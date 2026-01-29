"use strict";
// services/partidos/comenzarPartido.service.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ComenzarPartidoService = void 0;
const Partido_1 = __importDefault(require("../../models/BD/Partido"));
const Liga_1 = __importDefault(require("../../models/BD/Liga"));
const mongoose_1 = require("mongoose");
const Usuario_model_1 = __importDefault(require("../../models/BD/Usuario.model"));
// ============================================
// Servicio Principal
// ============================================
class ComenzarPartidoService {
    // ============================================
    // MÉTODO 1: INICIAR PARTIDO CON ALINEACIONES
    // ============================================
    static async iniciarPartido(dto) {
        const errors = [];
        try {
            // 1. Validar ID
            if (!mongoose_1.Types.ObjectId.isValid(dto.id_partido)) {
                return {
                    success: false,
                    message: 'ID de partido inválido',
                    errors: ['El ID proporcionado no es válido']
                };
            }
            // 2. Buscar partido Y liga
            const partido = await Partido_1.default.findById(dto.id_partido);
            const arbitro = await Usuario_model_1.default.findOne({ id_usuario: dto.id_arbitro });
            if (!arbitro) {
                return {
                    success: false,
                    message: 'Arbitro no encontrado',
                    errors: ['No existe un partido con ese ID']
                };
            }
            if (!partido) {
                return {
                    success: false,
                    message: 'Partido no encontrado',
                    errors: ['No existe un partido con ese ID']
                };
            }
            const liga = await Liga_1.default.findById(partido.id_liga);
            if (!liga) {
                return {
                    success: false,
                    message: 'Liga no encontrada',
                    errors: ['No se pudo obtener la configuración de la liga']
                };
            }
            // 3. Validar árbitro
            if (partido.arbitraje.id_arbitro_principal.toString() !== arbitro._id.toString()) {
                return {
                    success: false,
                    message: 'No autorizado',
                    errors: ['Solo el árbitro principal puede iniciar el partido']
                };
            }
            // 4. Validar estado
            if (partido.estado !== 'programado') {
                return {
                    success: false,
                    message: 'El partido no puede ser iniciado',
                    errors: [`El partido está en estado: ${partido.estado}`]
                };
            }
            // 5. Validar acta
            if (partido.acta_cerrada) {
                return {
                    success: false,
                    message: 'El acta ya está cerrada',
                    errors: ['No se puede modificar un acta cerrada']
                };
            }
            // 6. NUEVA VALIDACIÓN: Alineaciones completas
            const validacionAlineaciones = this.validarAlineacionesCompletas(dto.alineacion_local, dto.alineacion_visitante);
            if (!validacionAlineaciones.valido) {
                errors.push(...validacionAlineaciones.errores);
            }
            // 7. Validar formato de hora
            const formatoHoraValido = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(dto.hora_inicio_real);
            if (!formatoHoraValido) {
                errors.push('Formato de hora inválido. Use HH:MM');
            }
            if (errors.length > 0) {
                return { success: false, message: 'Validación fallida', errors };
            }
            // 8. ACTUALIZAR ALINEACIONES EN EL PARTIDO
            // Equipo Local - Titulares
            partido.equipos.local.alineacion_titular = dto.alineacion_local.alineacion_titular.map(j => ({
                id_jugador: new mongoose_1.Types.ObjectId(j.id_jugador),
                nombre_completo: j.nombre_completo,
                numero_camiseta: j.numero_camiseta,
                posicion: j.posicion,
                es_titular: true,
                capitán: j.capitan,
                estadisticas: {
                    goles: 0,
                    asistencias: 0,
                    minutos_jugados: 0
                }
            }));
            // Equipo Local - Suplentes
            partido.equipos.local.suplentes = dto.alineacion_local.suplentes.map(j => ({
                id_jugador: new mongoose_1.Types.ObjectId(j.id_jugador),
                nombre_completo: j.nombre_completo,
                numero_camiseta: j.numero_camiseta,
                posicion: j.posicion,
                es_titular: false,
                capitán: j.capitan,
                estadisticas: {
                    goles: 0,
                    asistencias: 0,
                    minutos_jugados: 0
                }
            }));
            // Equipo Visitante - Titulares
            partido.equipos.visitante.alineacion_titular = dto.alineacion_visitante.alineacion_titular.map(j => ({
                id_jugador: new mongoose_1.Types.ObjectId(j.id_jugador),
                nombre_completo: j.nombre_completo,
                numero_camiseta: j.numero_camiseta,
                posicion: j.posicion,
                es_titular: true,
                capitán: j.capitan,
                estadisticas: {
                    goles: 0,
                    asistencias: 0,
                    minutos_jugados: 0
                }
            }));
            // Equipo Visitante - Suplentes
            partido.equipos.visitante.suplentes = dto.alineacion_visitante.suplentes.map(j => ({
                id_jugador: new mongoose_1.Types.ObjectId(j.id_jugador),
                nombre_completo: j.nombre_completo,
                numero_camiseta: j.numero_camiseta,
                posicion: j.posicion,
                es_titular: false,
                capitán: j.capitan,
                estadisticas: {
                    goles: 0,
                    asistencias: 0,
                    minutos_jugados: 0
                }
            }));
            // 9. Actualizar estado y horarios
            partido.estado = 'en_juego';
            if (!partido.horarios.real) {
                partido.horarios.real = {};
            }
            partido.horarios.real.hora_inicio = dto.hora_inicio_real;
            // Cálculo de hora de término estimada
            const duracionPartido = liga.configuracion.duracion_partido_minutos;
            const horaTerminoEstimada = this.calcularHoraTermino(dto.hora_inicio_real, duracionPartido);
            partido.horarios.programado.hora_termino = horaTerminoEstimada;
            const diferenciaInicio = this.calcularDiferenciaMinutos(partido.horarios.programado.hora_inicio, dto.hora_inicio_real);
            if (diferenciaInicio !== 0 && !partido.horarios.real.motivo_retraso) {
                partido.horarios.real.motivo_retraso =
                    `Inicio con ${Math.abs(diferenciaInicio)} minutos de ${diferenciaInicio > 0 ? 'retraso' : 'adelanto'}`;
            }
            // 10. Condiciones climáticas
            if (dto.condiciones_climaticas) {
                partido.condiciones_climaticas = dto.condiciones_climaticas;
            }
            // 11. Observaciones
            if (dto.observaciones_inicio) {
                if (!partido.arbitraje.observaciones) {
                    partido.arbitraje.observaciones = '';
                }
                partido.arbitraje.observaciones += `[INICIO] ${dto.observaciones_inicio}\n`;
            }
            // 12. Registrar evento de inicio
            const primerJugadorLocal = partido.equipos.local.alineacion_titular[0];
            partido.eventos.push({
                tipo: 'otro',
                minuto: 0,
                hora: dto.hora_inicio_real,
                equipo: 'local',
                jugador: {
                    id_jugador: partido.id_liga,
                    nombre: 'Sistema',
                    numero: 99
                },
                datos_adicionales: {
                    descripcion: `Inicio oficial del partido - ${partido.equipos.local.nombre} vs ${partido.equipos.visitante.nombre}`
                }
            });
            // 13. Incrementar versión
            if (partido.metadata) {
                partido.metadata.version_acta = (partido.metadata.version_acta || 1) + 1;
            }
            await partido.save();
            return {
                success: true,
                message: 'Partido iniciado exitosamente con alineaciones registradas',
                partido,
                metadata: {
                    duracion_programada: duracionPartido,
                    hora_termino_estimada: horaTerminoEstimada,
                    diferencia_minutos: diferenciaInicio
                }
            };
        }
        catch (error) {
            console.error('Error al iniciar partido:', error);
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
    /**
     * Valida que las alineaciones estén completas y correctas
     */
    static validarAlineacionesCompletas(local, visitante) {
        const errores = [];
        // ===== VALIDACIONES EQUIPO LOCAL =====
        if (!local.alineacion_titular || local.alineacion_titular.length < 1) {
            errores.push('El equipo local debe tener al menos 7 jugadores titulares');
        }
        if (local.alineacion_titular && local.alineacion_titular.length > 11) {
            errores.push('El equipo local no puede tener más de 11 jugadores titulares');
        }
        const capitanLocal = local.alineacion_titular?.some(j => j.capitan);
        if (!capitanLocal) {
            errores.push('El equipo local debe tener un capitán designado');
        }
        // Validar que solo haya un capitán en local
        const cantidadCapitanesLocal = [
            ...local.alineacion_titular,
            ...local.suplentes
        ].filter(j => j.capitan).length;
        if (cantidadCapitanesLocal > 1) {
            errores.push('El equipo local solo puede tener un capitán');
        }
        // Validar números únicos en local
        const numerosLocal = [
            ...local.alineacion_titular.map(j => j.numero_camiseta),
            ...local.suplentes.map(j => j.numero_camiseta)
        ];
        if (new Set(numerosLocal).size !== numerosLocal.length) {
            errores.push('El equipo local tiene números de camiseta duplicados');
        }
        // Validar que los números estén en rango válido (1-99)
        const numerosInvalidosLocal = numerosLocal.filter(n => n < 1 || n > 99);
        if (numerosInvalidosLocal.length > 0) {
            errores.push('El equipo local tiene números de camiseta fuera del rango permitido (1-99)');
        }
        // ===== VALIDACIONES EQUIPO VISITANTE =====
        if (!visitante.alineacion_titular || visitante.alineacion_titular.length < 1) {
            errores.push('El equipo visitante debe tener al menos 7 jugadores titulares');
        }
        if (visitante.alineacion_titular && visitante.alineacion_titular.length > 11) {
            errores.push('El equipo visitante no puede tener más de 11 jugadores titulares');
        }
        const capitanVisitante = visitante.alineacion_titular?.some(j => j.capitan);
        if (!capitanVisitante) {
            errores.push('El equipo visitante debe tener un capitán designado');
        }
        // Validar que solo haya un capitán en visitante
        const cantidadCapitanesVisitante = [
            ...visitante.alineacion_titular,
            ...visitante.suplentes
        ].filter(j => j.capitan).length;
        if (cantidadCapitanesVisitante > 1) {
            errores.push('El equipo visitante solo puede tener un capitán');
        }
        // Validar números únicos en visitante
        const numerosVisitante = [
            ...visitante.alineacion_titular.map(j => j.numero_camiseta),
            ...visitante.suplentes.map(j => j.numero_camiseta)
        ];
        if (new Set(numerosVisitante).size !== numerosVisitante.length) {
            errores.push('El equipo visitante tiene números de camiseta duplicados');
        }
        // Validar que los números estén en rango válido (1-99)
        const numerosInvalidosVisitante = numerosVisitante.filter(n => n < 1 || n > 99);
        if (numerosInvalidosVisitante.length > 0) {
            errores.push('El equipo visitante tiene números de camiseta fuera del rango permitido (1-99)');
        }
        // Validar que todos los jugadores tengan posición asignada
        const jugadoresSinPosicionLocal = [
            ...local.alineacion_titular,
            ...local.suplentes
        ].filter(j => !j.posicion || j.posicion.trim() === '');
        if (jugadoresSinPosicionLocal.length > 0) {
            errores.push('Todos los jugadores del equipo local deben tener una posición asignada');
        }
        const jugadoresSinPosicionVisitante = [
            ...visitante.alineacion_titular,
            ...visitante.suplentes
        ].filter(j => !j.posicion || j.posicion.trim() === '');
        if (jugadoresSinPosicionVisitante.length > 0) {
            errores.push('Todos los jugadores del equipo visitante deben tener una posición asignada');
        }
        console.log(errores);
        return {
            valido: errores.length === 0,
            errores
        };
    }
    /**
     * Calcula la hora de término sumando minutos a hora de inicio
     */
    static calcularHoraTermino(horaInicio, duracionMinutos) {
        const [horas, minutos] = horaInicio.split(':').map(Number);
        const fecha = new Date();
        fecha.setHours(horas, minutos, 0, 0);
        fecha.setMinutes(fecha.getMinutes() + duracionMinutos);
        const horasFinales = String(fecha.getHours()).padStart(2, '0');
        const minutosFinales = String(fecha.getMinutes()).padStart(2, '0');
        return `${horasFinales}:${minutosFinales}`;
    }
    /**
     * Calcula diferencia en minutos entre dos horas
     */
    static calcularDiferenciaMinutos(hora1, hora2) {
        const [h1, m1] = hora1.split(':').map(Number);
        const [h2, m2] = hora2.split(':').map(Number);
        const minutos1 = h1 * 60 + m1;
        const minutos2 = h2 * 60 + m2;
        return minutos2 - minutos1;
    }
    /**
     * Verifica si un partido puede iniciarse
     */
    static async puedeIniciarPartido(id_partido) {
        const razones = [];
        try {
            if (!mongoose_1.Types.ObjectId.isValid(id_partido)) {
                razones.push('ID de partido inválido');
                return { puede: false, razones };
            }
            const partido = await Partido_1.default.findById(id_partido);
            if (!partido) {
                razones.push('Partido no encontrado');
                return { puede: false, razones };
            }
            // Verificar estado
            if (partido.estado !== 'programado') {
                razones.push(`El partido está en estado '${partido.estado}', debe estar en 'programado'`);
            }
            // Verificar acta cerrada
            if (partido.acta_cerrada) {
                razones.push('El acta del partido está cerrada');
            }
            // Verificar liga
            const liga = await Liga_1.default.findById(partido.id_liga);
            if (!liga) {
                razones.push('No se encontró la liga asociada al partido');
            }
            return {
                puede: razones.length === 0,
                razones
            };
        }
        catch (error) {
            razones.push('Error al verificar el partido');
            return { puede: false, razones };
        }
    }
    /**
     * Calcula estadísticas finales basadas en eventos del partido
     */
    static calcularEstadisticasFinales(partido) {
        const estadisticas = {
            goles_local: 0,
            goles_visitante: 0,
            tarjetas_amarillas_local: 0,
            tarjetas_amarillas_visitante: 0,
            tarjetas_rojas_local: 0,
            tarjetas_rojas_visitante: 0,
            jugadores: new Map()
        };
        // Inicializar jugadores
        const todosJugadores = [
            ...partido.equipos.local.alineacion_titular,
            ...partido.equipos.local.suplentes,
            ...partido.equipos.visitante.alineacion_titular,
            ...partido.equipos.visitante.suplentes
        ];
        for (const jugador of todosJugadores) {
            estadisticas.jugadores.set(jugador.id_jugador.toString(), {
                goles: 0,
                asistencias: 0,
                minutos_jugados: jugador.es_titular ? 90 : 0
            });
        }
        // Procesar eventos
        for (const evento of partido.eventos) {
            const jugadorId = evento.jugador.id_jugador.toString();
            switch (evento.tipo) {
                case 'gol':
                    if (evento.equipo === 'local') {
                        estadisticas.goles_local++;
                    }
                    else {
                        estadisticas.goles_visitante++;
                    }
                    const statsGol = estadisticas.jugadores.get(jugadorId);
                    if (statsGol) {
                        statsGol.goles++;
                    }
                    if (evento.datos_adicionales?.asistencia_jugador_id) {
                        const asistenciaId = evento.datos_adicionales.asistencia_jugador_id.toString();
                        const statsAsist = estadisticas.jugadores.get(asistenciaId);
                        if (statsAsist) {
                            statsAsist.asistencias++;
                        }
                    }
                    break;
                case 'tarjeta_amarilla':
                    if (evento.equipo === 'local') {
                        estadisticas.tarjetas_amarillas_local++;
                    }
                    else {
                        estadisticas.tarjetas_amarillas_visitante++;
                    }
                    break;
                case 'tarjeta_roja':
                    if (evento.equipo === 'local') {
                        estadisticas.tarjetas_rojas_local++;
                    }
                    else {
                        estadisticas.tarjetas_rojas_visitante++;
                    }
                    break;
                case 'cambio':
                    const statsCambio = estadisticas.jugadores.get(jugadorId);
                    if (statsCambio) {
                        statsCambio.minutos_jugados = evento.minuto;
                    }
                    if (evento.datos_adicionales?.jugador_entrante_id) {
                        const entranteId = evento.datos_adicionales.jugador_entrante_id.toString();
                        const statsEntrante = estadisticas.jugadores.get(entranteId);
                        if (statsEntrante) {
                            statsEntrante.minutos_jugados = 90 - evento.minuto;
                        }
                    }
                    break;
            }
        }
        return estadisticas;
    }
}
exports.ComenzarPartidoService = ComenzarPartidoService;
