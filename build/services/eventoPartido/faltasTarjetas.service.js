"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FaltasTarjetasService = void 0;
const Partido_1 = __importDefault(require("../../models/BD/Partido"));
const catalogoFalta_1 = __importDefault(require("../../models/BD/catalogos/catalogoFalta"));
const catalogoTarjeta_1 = __importDefault(require("../../models/BD/catalogos/catalogoTarjeta"));
const mongoose_1 = require("mongoose");
// ============================================
// Servicio de Faltas y Tarjetas
// ============================================
class FaltasTarjetasService {
    // ============================================
    // REGISTRAR FALTA (con tarjeta opcional)
    // ============================================
    static async registrarFalta(dto) {
        try {
            // 1. Validar ID del partido
            if (!mongoose_1.Types.ObjectId.isValid(dto.id_partido)) {
                return {
                    success: false,
                    message: 'ID de partido inválido',
                    errors: ['El ID proporcionado no es válido']
                };
            }
            // 2. Buscar partido
            const partido = await Partido_1.default.findById(dto.id_partido);
            if (!partido) {
                return {
                    success: false,
                    message: 'Partido no encontrado',
                    errors: ['No existe un partido con ese ID']
                };
            }
            // 3. Validar que el partido esté en juego o finalizado
            const estadosPermitidos = ['en_juego', 'finalizado'];
            if (!estadosPermitidos.includes(partido.estado)) {
                return {
                    success: false,
                    message: 'No se pueden registrar eventos en este partido',
                    errors: [`El partido está en estado: ${partido.estado}. Solo se pueden registrar faltas cuando el partido está en juego o finalizado.`]
                };
            }
            // 4. Validar que el acta no esté cerrada
            if (partido.acta_cerrada) {
                return {
                    success: false,
                    message: 'El acta está cerrada',
                    errors: ['No se pueden registrar eventos en un acta cerrada']
                };
            }
            // 5. Validar árbitro principal
            if (partido.arbitraje.id_arbitro_principal.toString() !== dto.id_arbitro) {
                return {
                    success: false,
                    message: 'No autorizado',
                    errors: ['Solo el árbitro principal puede registrar faltas']
                };
            }
            // 6. Validar minuto
            if (dto.minuto < 0 || dto.minuto > 130) {
                return {
                    success: false,
                    message: 'Minuto inválido',
                    errors: ['El minuto debe estar entre 0 y 130']
                };
            }
            // 7. Validar tipo de falta en catálogo
            const tipoFalta = await catalogoFalta_1.default.findOne({
                codigo: dto.codigo_tipo_falta.toUpperCase(),
                activo: true
            });
            if (!tipoFalta) {
                return {
                    success: false,
                    message: 'Tipo de falta no válido',
                    errors: [`El código de falta "${dto.codigo_tipo_falta}" no existe en el catálogo`]
                };
            }
            // 8. Si hay tarjeta, validar motivo en catálogo
            let motivoTarjeta = null;
            if (dto.tarjeta) {
                motivoTarjeta = await catalogoTarjeta_1.default.findOne({
                    codigo: dto.tarjeta.codigo_motivo.toUpperCase(),
                    activo: true
                });
                if (!motivoTarjeta) {
                    return {
                        success: false,
                        message: 'Motivo de tarjeta no válido',
                        errors: [`El código de motivo "${dto.tarjeta.codigo_motivo}" no existe en el catálogo`]
                    };
                }
                // Validar que el tipo de tarjeta sea compatible con el motivo
                if (motivoTarjeta.tipo_tarjeta !== 'ambas' && motivoTarjeta.tipo_tarjeta !== dto.tarjeta.tipo) {
                    return {
                        success: false,
                        message: 'Tipo de tarjeta incompatible',
                        errors: [`El motivo "${motivoTarjeta.nombre}" solo aplica para tarjeta ${motivoTarjeta.tipo_tarjeta}`]
                    };
                }
            }
            // 9. Obtener hora actual
            const ahora = new Date();
            const horaEvento = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
            // 10. Crear evento de falta
            const eventoFalta = {
                tipo: 'falta',
                minuto: dto.minuto,
                hora: horaEvento,
                equipo: dto.equipo_infractor,
                jugador: {
                    id_jugador: new mongoose_1.Types.ObjectId(dto.jugador_infractor.id_jugador),
                    nombre: dto.jugador_infractor.nombre,
                    numero: dto.jugador_infractor.numero
                },
                datos_adicionales: {
                    tipo_falta: tipoFalta.codigo,
                    tipo_falta_nombre: tipoFalta.nombre,
                    gravedad: tipoFalta.gravedad,
                    descripcion: dto.descripcion || tipoFalta.descripcion
                }
            };
            // Agregar jugador afectado si existe
            if (dto.jugador_afectado) {
                eventoFalta.datos_adicionales.jugador_afectado_id = new mongoose_1.Types.ObjectId(dto.jugador_afectado.id_jugador);
                eventoFalta.datos_adicionales.jugador_afectado_nombre = dto.jugador_afectado.nombre;
                eventoFalta.datos_adicionales.jugador_afectado_numero = dto.jugador_afectado.numero;
            }
            partido.eventos.push(eventoFalta);
            // 11. Si hay tarjeta, crear evento de tarjeta
            let tarjetasAcumuladas = null;
            if (dto.tarjeta && motivoTarjeta) {
                const tipoEventoTarjeta = dto.tarjeta.tipo === 'amarilla' ? 'tarjeta_amarilla' : 'tarjeta_roja';
                const eventoTarjeta = {
                    tipo: tipoEventoTarjeta,
                    minuto: dto.minuto,
                    hora: horaEvento,
                    equipo: dto.equipo_infractor,
                    jugador: {
                        id_jugador: new mongoose_1.Types.ObjectId(dto.jugador_infractor.id_jugador),
                        nombre: dto.jugador_infractor.nombre,
                        numero: dto.jugador_infractor.numero
                    },
                    datos_adicionales: {
                        tarjeta_tipo: dto.tarjeta.tipo === 'amarilla' ? 'amonestacion' : 'expulsion',
                        motivo_tarjeta: motivoTarjeta.codigo,
                        motivo_tarjeta_nombre: motivoTarjeta.nombre,
                        descripcion: dto.tarjeta.descripcion || motivoTarjeta.descripcion,
                        arbitro_id: new mongoose_1.Types.ObjectId(dto.id_arbitro),
                        derivada_de_falta: tipoFalta.codigo
                    }
                };
                partido.eventos.push(eventoTarjeta);
                // Calcular tarjetas acumuladas del jugador
                tarjetasAcumuladas = this.calcularTarjetasJugador(partido, dto.jugador_infractor.id_jugador);
                // Si es doble amarilla, registrar expulsión automática
                if (tarjetasAcumuladas.amarillas >= 2 && dto.tarjeta.tipo === 'amarilla') {
                    const eventoExpulsion = {
                        tipo: 'tarjeta_roja',
                        minuto: dto.minuto,
                        hora: horaEvento,
                        equipo: dto.equipo_infractor,
                        jugador: {
                            id_jugador: new mongoose_1.Types.ObjectId(dto.jugador_infractor.id_jugador),
                            nombre: dto.jugador_infractor.nombre,
                            numero: dto.jugador_infractor.numero
                        },
                        datos_adicionales: {
                            tarjeta_tipo: 'expulsion',
                            motivo_tarjeta: 'DOBLE_AMARILLA',
                            motivo_tarjeta_nombre: 'Doble amonestación',
                            descripcion: 'Expulsión automática por doble tarjeta amarilla',
                            arbitro_id: new mongoose_1.Types.ObjectId(dto.id_arbitro)
                        }
                    };
                    partido.eventos.push(eventoExpulsion);
                    tarjetasAcumuladas.rojas = 1;
                    tarjetasAcumuladas.expulsado = true;
                }
            }
            // 12. Incrementar versión del acta
            if (partido.metadata) {
                partido.metadata.version_acta = (partido.metadata.version_acta || 1) + 1;
            }
            // 13. Guardar cambios
            await partido.save();
            return {
                success: true,
                message: dto.tarjeta
                    ? `Falta y tarjeta ${dto.tarjeta.tipo} registradas exitosamente`
                    : 'Falta registrada exitosamente',
                partido,
                evento: eventoFalta,
                tarjetas_acumuladas: tarjetasAcumuladas || undefined
            };
        }
        catch (error) {
            console.error('Error al registrar falta:', error);
            return {
                success: false,
                message: 'Error interno del servidor',
                errors: [error instanceof Error ? error.message : 'Error desconocido']
            };
        }
    }
    // ============================================
    // REGISTRAR TARJETA DIRECTA (sin falta asociada)
    // Para casos como: protestar, quitarse camiseta, etc.
    // ============================================
    static async registrarTarjetaDirecta(dto) {
        try {
            // 1. Validaciones básicas
            if (!mongoose_1.Types.ObjectId.isValid(dto.id_partido)) {
                return {
                    success: false,
                    message: 'ID de partido inválido',
                    errors: ['El ID proporcionado no es válido']
                };
            }
            const partido = await Partido_1.default.findById(dto.id_partido);
            if (!partido) {
                return {
                    success: false,
                    message: 'Partido no encontrado',
                    errors: ['No existe un partido con ese ID']
                };
            }
            // 2. Validar estado del partido
            const estadosPermitidos = ['en_juego', 'finalizado'];
            if (!estadosPermitidos.includes(partido.estado)) {
                return {
                    success: false,
                    message: 'No se pueden registrar eventos en este partido',
                    errors: [`El partido está en estado: ${partido.estado}. Solo se pueden registrar tarjetas cuando el partido está en juego o finalizado.`]
                };
            }
            if (partido.acta_cerrada) {
                return {
                    success: false,
                    message: 'El acta está cerrada',
                    errors: ['No se pueden registrar eventos en un acta cerrada']
                };
            }
            // 3. Validar árbitro
            if (partido.arbitraje.id_arbitro_principal.toString() !== dto.id_arbitro) {
                return {
                    success: false,
                    message: 'No autorizado',
                    errors: ['Solo el árbitro principal puede registrar tarjetas']
                };
            }
            // 4. Validar minuto
            if (dto.minuto < 0 || dto.minuto > 130) {
                return {
                    success: false,
                    message: 'Minuto inválido',
                    errors: ['El minuto debe estar entre 0 y 130']
                };
            }
            // 5. Validar motivo en catálogo
            const motivoTarjeta = await catalogoTarjeta_1.default.findOne({
                codigo: dto.codigo_motivo.toUpperCase(),
                activo: true
            });
            if (!motivoTarjeta) {
                return {
                    success: false,
                    message: 'Motivo de tarjeta no válido',
                    errors: [`El código de motivo "${dto.codigo_motivo}" no existe en el catálogo`]
                };
            }
            // Validar compatibilidad de tipo
            if (motivoTarjeta.tipo_tarjeta !== 'ambas' && motivoTarjeta.tipo_tarjeta !== dto.tipo_tarjeta) {
                return {
                    success: false,
                    message: 'Tipo de tarjeta incompatible',
                    errors: [`El motivo "${motivoTarjeta.nombre}" solo aplica para tarjeta ${motivoTarjeta.tipo_tarjeta}`]
                };
            }
            // Validar que aplique al tipo de persona
            if (motivoTarjeta.aplica_a !== 'ambos' && motivoTarjeta.aplica_a !== dto.persona.tipo) {
                return {
                    success: false,
                    message: 'Motivo no aplicable',
                    errors: [`El motivo "${motivoTarjeta.nombre}" solo aplica a ${motivoTarjeta.aplica_a}`]
                };
            }
            // 6. Crear evento de tarjeta
            const ahora = new Date();
            const horaEvento = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
            const tipoEventoTarjeta = dto.tipo_tarjeta === 'amarilla' ? 'tarjeta_amarilla' : 'tarjeta_roja';
            const eventoTarjeta = {
                tipo: tipoEventoTarjeta,
                minuto: dto.minuto,
                hora: horaEvento,
                equipo: dto.equipo,
                jugador: {
                    id_jugador: new mongoose_1.Types.ObjectId(dto.persona.id),
                    nombre: dto.persona.nombre,
                    numero: dto.persona.numero || 0
                },
                datos_adicionales: {
                    tarjeta_tipo: dto.tipo_tarjeta === 'amarilla' ? 'amonestacion' : 'expulsion',
                    motivo_tarjeta: motivoTarjeta.codigo,
                    motivo_tarjeta_nombre: motivoTarjeta.nombre,
                    descripcion: dto.descripcion || motivoTarjeta.descripcion,
                    arbitro_id: new mongoose_1.Types.ObjectId(dto.id_arbitro),
                    es_entrenador: dto.persona.tipo === 'entrenador'
                }
            };
            partido.eventos.push(eventoTarjeta);
            // 7. Calcular tarjetas acumuladas (solo para jugadores)
            let tarjetasAcumuladas = null;
            if (dto.persona.tipo === 'jugador') {
                tarjetasAcumuladas = this.calcularTarjetasJugador(partido, dto.persona.id);
                // Doble amarilla = expulsión automática
                if (tarjetasAcumuladas.amarillas >= 2 && dto.tipo_tarjeta === 'amarilla') {
                    const eventoExpulsion = {
                        tipo: 'tarjeta_roja',
                        minuto: dto.minuto,
                        hora: horaEvento,
                        equipo: dto.equipo,
                        jugador: {
                            id_jugador: new mongoose_1.Types.ObjectId(dto.persona.id),
                            nombre: dto.persona.nombre,
                            numero: dto.persona.numero || 0
                        },
                        datos_adicionales: {
                            tarjeta_tipo: 'expulsion',
                            motivo_tarjeta: 'DOBLE_AMARILLA',
                            motivo_tarjeta_nombre: 'Doble amonestación',
                            descripcion: 'Expulsión automática por doble tarjeta amarilla',
                            arbitro_id: new mongoose_1.Types.ObjectId(dto.id_arbitro)
                        }
                    };
                    partido.eventos.push(eventoExpulsion);
                    tarjetasAcumuladas.rojas = 1;
                    tarjetasAcumuladas.expulsado = true;
                }
            }
            // 8. Incrementar versión
            if (partido.metadata) {
                partido.metadata.version_acta = (partido.metadata.version_acta || 1) + 1;
            }
            await partido.save();
            const tipoPersona = dto.persona.tipo === 'entrenador' ? 'al entrenador' : 'al jugador';
            return {
                success: true,
                message: `Tarjeta ${dto.tipo_tarjeta} registrada ${tipoPersona} exitosamente`,
                partido,
                evento: eventoTarjeta,
                tarjetas_acumuladas: tarjetasAcumuladas || undefined
            };
        }
        catch (error) {
            console.error('Error al registrar tarjeta:', error);
            return {
                success: false,
                message: 'Error interno del servidor',
                errors: [error instanceof Error ? error.message : 'Error desconocido']
            };
        }
    }
    // ============================================
    // OBTENER FALTAS DE UN PARTIDO
    // ============================================
    static async obtenerFaltas(id_partido) {
        try {
            if (!mongoose_1.Types.ObjectId.isValid(id_partido)) {
                return {
                    success: false,
                    message: 'ID de partido inválido',
                    errors: ['El ID proporcionado no es válido']
                };
            }
            const partido = await Partido_1.default.findById(id_partido)
                .select('eventos equipos.local.nombre equipos.visitante.nombre');
            if (!partido) {
                return {
                    success: false,
                    message: 'Partido no encontrado',
                    errors: ['No existe un partido con ese ID']
                };
            }
            const faltas = partido.eventos
                .filter(e => e.tipo === 'falta')
                .map(falta => ({
                minuto: falta.minuto,
                hora: falta.hora,
                equipo: falta.equipo,
                equipo_nombre: falta.equipo === 'local'
                    ? partido.equipos.local.nombre
                    : partido.equipos.visitante.nombre,
                jugador_infractor: {
                    id: falta.jugador.id_jugador,
                    nombre: falta.jugador.nombre,
                    numero: falta.jugador.numero
                },
                jugador_afectado: falta.datos_adicionales?.jugador_afectado_id
                    ? {
                        id: falta.datos_adicionales.jugador_afectado_id,
                        nombre: falta.datos_adicionales.jugador_afectado_nombre,
                        numero: falta.datos_adicionales.jugador_afectado_numero
                    }
                    : null,
                tipo_falta: {
                    codigo: falta.datos_adicionales?.tipo_falta,
                    nombre: falta.datos_adicionales?.tipo_falta_nombre
                },
                gravedad: falta.datos_adicionales?.gravedad,
                descripcion: falta.datos_adicionales?.descripcion
            }))
                .sort((a, b) => a.minuto - b.minuto);
            const faltasLocal = faltas.filter(f => f.equipo === 'local').length;
            const faltasVisitante = faltas.filter(f => f.equipo === 'visitante').length;
            return {
                success: true,
                message: 'Faltas obtenidas exitosamente',
                faltas,
                resumen: {
                    total_faltas: faltas.length,
                    faltas_local: faltasLocal,
                    faltas_visitante: faltasVisitante
                }
            };
        }
        catch (error) {
            console.error('Error al obtener faltas:', error);
            return {
                success: false,
                message: 'Error interno del servidor',
                errors: [error instanceof Error ? error.message : 'Error desconocido']
            };
        }
    }
    // ============================================
    // OBTENER TARJETAS DE UN PARTIDO
    // ============================================
    static async obtenerTarjetas(id_partido) {
        try {
            if (!mongoose_1.Types.ObjectId.isValid(id_partido)) {
                return {
                    success: false,
                    message: 'ID de partido inválido',
                    errors: ['El ID proporcionado no es válido']
                };
            }
            const partido = await Partido_1.default.findById(id_partido)
                .select('eventos equipos.local.nombre equipos.visitante.nombre');
            if (!partido) {
                return {
                    success: false,
                    message: 'Partido no encontrado',
                    errors: ['No existe un partido con ese ID']
                };
            }
            const tarjetas = partido.eventos
                .filter(e => e.tipo === 'tarjeta_amarilla' || e.tipo === 'tarjeta_roja')
                .map(tarjeta => ({
                minuto: tarjeta.minuto,
                hora: tarjeta.hora,
                tipo: tarjeta.tipo === 'tarjeta_amarilla' ? 'amarilla' : 'roja',
                equipo: tarjeta.equipo,
                equipo_nombre: tarjeta.equipo === 'local'
                    ? partido.equipos.local.nombre
                    : partido.equipos.visitante.nombre,
                persona: {
                    id: tarjeta.jugador.id_jugador,
                    nombre: tarjeta.jugador.nombre,
                    numero: tarjeta.jugador.numero,
                    es_entrenador: tarjeta.datos_adicionales?.es_entrenador || false
                },
                motivo: {
                    codigo: tarjeta.datos_adicionales?.motivo_tarjeta,
                    nombre: tarjeta.datos_adicionales?.motivo_tarjeta_nombre
                },
                descripcion: tarjeta.datos_adicionales?.descripcion,
                derivada_de_falta: tarjeta.datos_adicionales?.derivada_de_falta || null
            }))
                .sort((a, b) => a.minuto - b.minuto);
            const amarillasLocal = tarjetas.filter(t => t.tipo === 'amarilla' && t.equipo === 'local').length;
            const amarillasVisitante = tarjetas.filter(t => t.tipo === 'amarilla' && t.equipo === 'visitante').length;
            const rojasLocal = tarjetas.filter(t => t.tipo === 'roja' && t.equipo === 'local').length;
            const rojasVisitante = tarjetas.filter(t => t.tipo === 'roja' && t.equipo === 'visitante').length;
            return {
                success: true,
                message: 'Tarjetas obtenidas exitosamente',
                tarjetas,
                resumen: {
                    amarillas_local: amarillasLocal,
                    amarillas_visitante: amarillasVisitante,
                    rojas_local: rojasLocal,
                    rojas_visitante: rojasVisitante
                }
            };
        }
        catch (error) {
            console.error('Error al obtener tarjetas:', error);
            return {
                success: false,
                message: 'Error interno del servidor',
                errors: [error instanceof Error ? error.message : 'Error desconocido']
            };
        }
    }
    // ============================================
    // OBTENER CATÁLOGOS (para el frontend)
    // ============================================
    static async obtenerCatalogoFaltas() {
        try {
            const faltas = await catalogoFalta_1.default.find({ activo: true })
                .select('codigo nombre descripcion gravedad requiere_tarjeta tarjeta_sugerida')
                .sort({ orden: 1 })
                .lean();
            return {
                success: true,
                message: 'Catálogo de faltas obtenido exitosamente',
                catalogo: faltas
            };
        }
        catch (error) {
            console.error('Error al obtener catálogo de faltas:', error);
            return {
                success: false,
                message: 'Error interno del servidor',
                errors: [error instanceof Error ? error.message : 'Error desconocido']
            };
        }
    }
    static async obtenerCatalogoTarjetas(tipo) {
        try {
            const filtro = { activo: true };
            if (tipo) {
                filtro.$or = [
                    { tipo_tarjeta: tipo },
                    { tipo_tarjeta: 'ambas' }
                ];
            }
            const tarjetas = await catalogoTarjeta_1.default.find(filtro)
                .select('codigo nombre descripcion tipo_tarjeta categoria aplica_a')
                .sort({ orden: 1 })
                .lean();
            return {
                success: true,
                message: 'Catálogo de tarjetas obtenido exitosamente',
                catalogo: tarjetas
            };
        }
        catch (error) {
            console.error('Error al obtener catálogo de tarjetas:', error);
            return {
                success: false,
                message: 'Error interno del servidor',
                errors: [error instanceof Error ? error.message : 'Error desconocido']
            };
        }
    }
    // ============================================
    // MÉTODOS AUXILIARES
    // ============================================
    static calcularTarjetasJugador(partido, id_jugador) {
        const tarjetasJugador = partido.eventos.filter(e => (e.tipo === 'tarjeta_amarilla' || e.tipo === 'tarjeta_roja') &&
            e.jugador.id_jugador.toString() === id_jugador);
        const amarillas = tarjetasJugador.filter(t => t.tipo === 'tarjeta_amarilla').length;
        const rojas = tarjetasJugador.filter(t => t.tipo === 'tarjeta_roja').length;
        return {
            amarillas,
            rojas,
            expulsado: rojas > 0 || amarillas >= 2
        };
    }
}
exports.FaltasTarjetasService = FaltasTarjetasService;
