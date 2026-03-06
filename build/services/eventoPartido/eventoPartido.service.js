"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventosPartidoService = void 0;
const Partido_1 = __importDefault(require("../../models/BD/Partido"));
const Usuario_model_1 = __importDefault(require("../../models/BD/Usuario.model")); // Importar el modelo de Usuario
const mongoose_1 = require("mongoose");
// ============================================
// Servicio de Eventos del Partido
// ============================================
class EventosPartidoService {
    // Método auxiliar para obtener fotos de usuarios
    static async obtenerFotoUsuario(id_usuario) {
        try {
            const usuario = await Usuario_model_1.default.findById(id_usuario)
                .select('datos_personales.foto');
            // Retornar la foto si existe, sino una por defecto
            return usuario?.datos_personales?.foto || 'default-avatar.jpg';
        }
        catch (error) {
            console.error(`Error al obtener foto del usuario ${id_usuario}:`, error);
            return 'default-avatar.jpg';
        }
    }
    // ============================================
    // REGISTRAR GOL
    // ============================================
    static async registrarGol(dto) {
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
                    errors: [`El partido está en estado: ${partido.estado}. Solo se pueden registrar goles cuando el partido está en juego o finalizado.`]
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
                    errors: ['Solo el árbitro principal puede registrar goles']
                };
            }
            // 6. Validar minuto (debe ser razonable)
            if (dto.minuto < 0 || dto.minuto > 130) {
                return {
                    success: false,
                    message: 'Minuto inválido',
                    errors: ['El minuto debe estar entre 0 y 130']
                };
            }
            // 7. Validar que el jugador pertenezca al equipo indicado
            const equipoData = dto.equipo === 'local' ? partido.equipos.local : partido.equipos.visitante;
            const todosJugadores = [...equipoData.alineacion_titular, ...equipoData.suplentes];
            const jugadorEncontrado = todosJugadores.find(j => j.id_jugador.toString() === dto.jugador.id_jugador);
            // 8. Obtener fotos del jugador y asistente
            const fotoJugador = await this.obtenerFotoUsuario(dto.jugador.id_jugador);
            let fotoAsistente = null;
            if (dto.asistencia && !dto.es_autogol) {
                fotoAsistente = await this.obtenerFotoUsuario(dto.asistencia.id_jugador);
                // Validar que no sea el mismo jugador
                if (dto.asistencia.id_jugador === dto.jugador.id_jugador) {
                    return {
                        success: false,
                        message: 'Asistencia inválida',
                        errors: ['El goleador y el asistente no pueden ser el mismo jugador']
                    };
                }
            }
            // 9. Obtener hora actual para el evento
            const ahora = new Date();
            const horaEvento = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
            // 10. Crear el evento de gol con foto
            const nuevoEvento = {
                tipo: 'gol',
                minuto: dto.minuto,
                hora: horaEvento,
                equipo: dto.equipo,
                jugador: {
                    id_jugador: new mongoose_1.Types.ObjectId(dto.jugador.id_jugador),
                    nombre: dto.jugador.nombre,
                    numero: dto.jugador.numero,
                    foto: fotoJugador // Agregar foto
                },
                datos_adicionales: {
                    es_penal: dto.es_penal || false,
                    es_autogol: dto.es_autogol || false,
                    descripcion_gol: dto.descripcion || ''
                }
            };
            // 11. Agregar asistencia si existe (con foto)
            if (dto.asistencia && !dto.es_autogol && fotoAsistente) {
                nuevoEvento.datos_adicionales.asistencia_jugador_id = new mongoose_1.Types.ObjectId(dto.asistencia.id_jugador);
                nuevoEvento.datos_adicionales.asistencia_jugador_nombre = dto.asistencia.nombre;
                nuevoEvento.datos_adicionales.asistencia_jugador_foto = fotoAsistente; // Agregar foto del asistente
            }
            // 12. Agregar evento al partido
            partido.eventos.push(nuevoEvento);
            // 13. Actualizar marcador
            // Si es autogol, el gol cuenta para el equipo contrario
            if (dto.es_autogol) {
                if (dto.equipo === 'local') {
                    partido.resultado.goles_visitante += 1;
                }
                else {
                    partido.resultado.goles_local += 1;
                }
            }
            else {
                if (dto.equipo === 'local') {
                    partido.resultado.goles_local += 1;
                }
                else {
                    partido.resultado.goles_visitante += 1;
                }
            }
            // 14. Actualizar estadísticas del jugador en la alineación
            if (!dto.es_autogol) {
                const jugadorIndex = equipoData.alineacion_titular.findIndex(j => j.id_jugador.toString() === dto.jugador.id_jugador);
                if (jugadorIndex !== -1) {
                    if (dto.equipo === 'local') {
                        partido.equipos.local.alineacion_titular[jugadorIndex].estadisticas.goles += 1;
                    }
                    else {
                        partido.equipos.visitante.alineacion_titular[jugadorIndex].estadisticas.goles += 1;
                    }
                }
                // Actualizar asistencia si existe
                if (dto.asistencia) {
                    const asistenciaIndex = equipoData.alineacion_titular.findIndex(j => j.id_jugador.toString() === dto.asistencia.id_jugador);
                    if (asistenciaIndex !== -1) {
                        if (dto.equipo === 'local') {
                            partido.equipos.local.alineacion_titular[asistenciaIndex].estadisticas.asistencias += 1;
                        }
                        else {
                            partido.equipos.visitante.alineacion_titular[asistenciaIndex].estadisticas.asistencias += 1;
                        }
                    }
                }
            }
            // 15. Incrementar versión del acta
            if (partido.metadata) {
                partido.metadata.version_acta = (partido.metadata.version_acta || 1) + 1;
            }
            // 16. Guardar cambios
            await partido.save();
            return {
                success: true,
                message: dto.es_autogol
                    ? 'Autogol registrado exitosamente'
                    : 'Gol registrado exitosamente',
                partido,
                evento: nuevoEvento,
                resultado_actual: {
                    goles_local: partido.resultado.goles_local,
                    goles_visitante: partido.resultado.goles_visitante
                }
            };
        }
        catch (error) {
            console.error('Error al registrar gol:', error);
            return {
                success: false,
                message: 'Error interno del servidor',
                errors: [error instanceof Error ? error.message : 'Error desconocido']
            };
        }
    }
    // ============================================
    // ELIMINAR/ANULAR GOL (por si el árbitro se equivoca)
    // ============================================
    static async anularGol(id_partido, id_arbitro, minuto, id_jugador, motivo) {
        try {
            // 1. Validaciones básicas
            if (!mongoose_1.Types.ObjectId.isValid(id_partido)) {
                return {
                    success: false,
                    message: 'ID de partido inválido',
                    errors: ['El ID proporcionado no es válido']
                };
            }
            const partido = await Partido_1.default.findById(id_partido);
            if (!partido) {
                return {
                    success: false,
                    message: 'Partido no encontrado',
                    errors: ['No existe un partido con ese ID']
                };
            }
            // 2. Validar estado y árbitro
            const estadosPermitidos = ['en_juego', 'finalizado'];
            if (!estadosPermitidos.includes(partido.estado)) {
                return {
                    success: false,
                    message: 'No se pueden modificar eventos en este partido',
                    errors: ['Solo se pueden anular goles cuando el partido está en juego o finalizado']
                };
            }
            if (partido.acta_cerrada) {
                return {
                    success: false,
                    message: 'El acta está cerrada',
                    errors: ['No se pueden modificar eventos en un acta cerrada']
                };
            }
            if (partido.arbitraje.id_arbitro_principal.toString() !== id_arbitro) {
                return {
                    success: false,
                    message: 'No autorizado',
                    errors: ['Solo el árbitro principal puede anular goles']
                };
            }
            // 3. Buscar el evento de gol a anular
            const golIndex = partido.eventos.findIndex(e => e.tipo === 'gol' &&
                e.minuto === minuto &&
                e.jugador.id_jugador.toString() === id_jugador);
            if (golIndex === -1) {
                return {
                    success: false,
                    message: 'Gol no encontrado',
                    errors: ['No se encontró un gol con esos datos para anular']
                };
            }
            const golAnulado = partido.eventos[golIndex];
            // 4. Actualizar marcador (restar el gol)
            const esAutogol = golAnulado.datos_adicionales?.es_autogol || false;
            if (esAutogol) {
                // Si era autogol, restar del equipo contrario
                if (golAnulado.equipo === 'local') {
                    partido.resultado.goles_visitante = Math.max(0, partido.resultado.goles_visitante - 1);
                }
                else {
                    partido.resultado.goles_local = Math.max(0, partido.resultado.goles_local - 1);
                }
            }
            else {
                // Gol normal, restar del equipo que anotó
                if (golAnulado.equipo === 'local') {
                    partido.resultado.goles_local = Math.max(0, partido.resultado.goles_local - 1);
                }
                else {
                    partido.resultado.goles_visitante = Math.max(0, partido.resultado.goles_visitante - 1);
                }
            }
            // 5. Actualizar estadísticas del jugador
            if (!esAutogol) {
                const equipoData = golAnulado.equipo === 'local' ? partido.equipos.local : partido.equipos.visitante;
                const jugadorIndex = equipoData.alineacion_titular.findIndex(j => j.id_jugador.toString() === id_jugador);
                if (jugadorIndex !== -1) {
                    if (golAnulado.equipo === 'local') {
                        partido.equipos.local.alineacion_titular[jugadorIndex].estadisticas.goles =
                            Math.max(0, partido.equipos.local.alineacion_titular[jugadorIndex].estadisticas.goles - 1);
                    }
                    else {
                        partido.equipos.visitante.alineacion_titular[jugadorIndex].estadisticas.goles =
                            Math.max(0, partido.equipos.visitante.alineacion_titular[jugadorIndex].estadisticas.goles - 1);
                    }
                }
                // Restar asistencia si existía
                if (golAnulado.datos_adicionales?.asistencia_jugador_id) {
                    const asistenciaIndex = equipoData.alineacion_titular.findIndex(j => j.id_jugador.toString() === golAnulado.datos_adicionales.asistencia_jugador_id.toString());
                    if (asistenciaIndex !== -1) {
                        if (golAnulado.equipo === 'local') {
                            partido.equipos.local.alineacion_titular[asistenciaIndex].estadisticas.asistencias =
                                Math.max(0, partido.equipos.local.alineacion_titular[asistenciaIndex].estadisticas.asistencias - 1);
                        }
                        else {
                            partido.equipos.visitante.alineacion_titular[asistenciaIndex].estadisticas.asistencias =
                                Math.max(0, partido.equipos.visitante.alineacion_titular[asistenciaIndex].estadisticas.asistencias - 1);
                        }
                    }
                }
            }
            // 6. Marcar el evento como anulado (en vez de eliminarlo, para mantener historial)
            partido.eventos[golIndex].tipo = 'otro';
            partido.eventos[golIndex].datos_adicionales = {
                ...partido.eventos[golIndex].datos_adicionales,
                descripcion: `[GOL ANULADO] Motivo: ${motivo}. Datos originales: Jugador ${golAnulado.jugador.nombre} (#${golAnulado.jugador.numero})`
            };
            // 7. Registrar evento de anulación
            const ahora = new Date();
            const horaEvento = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
            partido.eventos.push({
                tipo: 'incidencia',
                minuto: golAnulado.minuto,
                hora: horaEvento,
                equipo: golAnulado.equipo,
                jugador: golAnulado.jugador,
                datos_adicionales: {
                    descripcion: `Gol anulado por el árbitro. Motivo: ${motivo}`
                }
            });
            // 8. Incrementar versión
            if (partido.metadata) {
                partido.metadata.version_acta = (partido.metadata.version_acta || 1) + 1;
            }
            await partido.save();
            return {
                success: true,
                message: 'Gol anulado exitosamente',
                partido,
                resultado_actual: {
                    goles_local: partido.resultado.goles_local,
                    goles_visitante: partido.resultado.goles_visitante
                }
            };
        }
        catch (error) {
            console.error('Error al anular gol:', error);
            return {
                success: false,
                message: 'Error interno del servidor',
                errors: [error instanceof Error ? error.message : 'Error desconocido']
            };
        }
    }
    // ============================================
    // OBTENER GOLES DE UN PARTIDO (ahora con fotos)
    // ============================================
    static async obtenerGoles(id_partido) {
        try {
            if (!mongoose_1.Types.ObjectId.isValid(id_partido)) {
                return {
                    success: false,
                    message: 'ID de partido inválido',
                    errors: ['El ID proporcionado no es válido']
                };
            }
            const partido = await Partido_1.default.findById(id_partido)
                .select('eventos resultado equipos.local.nombre equipos.visitante.nombre');
            if (!partido) {
                return {
                    success: false,
                    message: 'Partido no encontrado',
                    errors: ['No existe un partido con ese ID']
                };
            }
            // Filtrar solo los eventos de tipo 'gol'
            const goles = partido.eventos
                .filter(e => e.tipo === 'gol')
                .map(gol => ({
                minuto: gol.minuto,
                hora: gol.hora,
                equipo: gol.equipo,
                equipo_nombre: gol.equipo === 'local'
                    ? partido.equipos.local.nombre
                    : partido.equipos.visitante.nombre,
                jugador: {
                    id: gol.jugador.id_jugador,
                    nombre: gol.jugador.nombre,
                    numero: gol.jugador.numero,
                },
                es_penal: gol.datos_adicionales?.es_penal || false,
                es_autogol: gol.datos_adicionales?.es_autogol || false,
                asistencia: gol.datos_adicionales?.asistencia_jugador_nombre
                    ? {
                        id: gol.datos_adicionales.asistencia_jugador_id,
                        nombre: gol.datos_adicionales.asistencia_jugador_nombre,
                    }
                    : null,
                descripcion: gol.datos_adicionales?.descripcion_gol || null
            }))
                .sort((a, b) => a.minuto - b.minuto);
            return {
                success: true,
                message: 'Goles obtenidos exitosamente',
                goles,
                resultado: partido.resultado
            };
        }
        catch (error) {
            console.error('Error al obtener goles:', error);
            return {
                success: false,
                message: 'Error interno del servidor',
                errors: [error instanceof Error ? error.message : 'Error desconocido']
            };
        }
    }
    // ============================================
    // OBTENER INTEGRANTES DE AMBOS EQUIPOS CON FOTOS
    // Para que el árbitro pueda seleccionar jugadores
    // ============================================
    static async obtenerIntegrantesEquipos(id_partido) {
        try {
            if (!mongoose_1.Types.ObjectId.isValid(id_partido)) {
                return {
                    success: false,
                    message: 'ID de partido inválido',
                    errors: ['El ID proporcionado no es válido']
                };
            }
            const partido = await Partido_1.default.findById(id_partido)
                .select('equipos.local equipos.visitante estado id_categoria');
            if (!partido) {
                return {
                    success: false,
                    message: 'Partido no encontrado',
                    errors: ['No existe un partido con ese ID']
                };
            }
            // Obtener IDs de todos los jugadores del partido
            const todosJugadoresIds = [
                ...partido.equipos.local.alineacion_titular.map(j => j.id_jugador.toString()),
                ...partido.equipos.local.suplentes.map(j => j.id_jugador.toString()),
                ...partido.equipos.visitante.alineacion_titular.map(j => j.id_jugador.toString()),
                ...partido.equipos.visitante.suplentes.map(j => j.id_jugador.toString())
            ];
            // Buscar los participantes (jugadores) con sus categorías
            const participantes = await Usuario_model_1.default.find({
                _id: { $in: todosJugadoresIds }
            }).select('datos_especificos.categoria');
            // Crear un mapa de jugadores que pertenecen a la categoría del partido
            const jugadoresEnCategoria = new Set();
            const idCategoriaPartido = partido.id_categoria.toString();
            participantes.forEach(participante => {
                const categoriaJugador = participante.datos_especificos?.categoria?.id_categoria?.toString();
                if (categoriaJugador === idCategoriaPartido) {
                    jugadoresEnCategoria.add(participante._id.toString());
                }
            });
            // Función para filtrar y mapear jugadores según la categoría
            const mapearJugadoresConFotos = async (jugadores, incluirCapitan = true) => {
                const jugadoresConFotos = [];
                for (const jugador of jugadores) {
                    const idJugador = jugador.id_jugador.toString();
                    // Filtrar solo jugadores que pertenecen a la categoría del partido
                    if (jugadoresEnCategoria.has(idJugador)) {
                        const foto = await this.obtenerFotoUsuario(idJugador);
                        jugadoresConFotos.push({
                            foto,
                            id_jugador: idJugador,
                            nombre: jugador.nombre_completo,
                            numero: jugador.numero_camiseta,
                            posicion: jugador.posicion,
                            ...(incluirCapitan && { es_capitan: jugador.capitán || false })
                        });
                    }
                }
                return jugadoresConFotos;
            };
            // Obtener todos los jugadores con fotos de manera concurrente (ya filtrados por categoría)
            const [titularesLocal, suplentesLocal, titularesVisitante, suplentesVisitante] = await Promise.all([
                mapearJugadoresConFotos(partido.equipos.local.alineacion_titular, true),
                mapearJugadoresConFotos(partido.equipos.local.suplentes, false),
                mapearJugadoresConFotos(partido.equipos.visitante.alineacion_titular, true),
                mapearJugadoresConFotos(partido.equipos.visitante.suplentes, false)
            ]);
            return {
                success: true,
                message: 'Integrantes obtenidos exitosamente',
                equipos: {
                    local: {
                        id_equipo: partido.equipos.local.id_equipo.toString(),
                        nombre: partido.equipos.local.nombre,
                        titulares: titularesLocal,
                        suplentes: suplentesLocal
                    },
                    visitante: {
                        id_equipo: partido.equipos.visitante.id_equipo.toString(),
                        nombre: partido.equipos.visitante.nombre,
                        titulares: titularesVisitante,
                        suplentes: suplentesVisitante
                    }
                }
            };
        }
        catch (error) {
            console.error('Error al obtener integrantes:', error);
            return {
                success: false,
                message: 'Error interno del servidor',
                errors: [error instanceof Error ? error.message : 'Error desconocido']
            };
        }
    }
    // ============================================
    // OBTENER FOTO DE UN JUGADOR ESPECÍFICO
    // ============================================
    static async obtenerFotoJugador(id_jugador) {
        try {
            if (!mongoose_1.Types.ObjectId.isValid(id_jugador)) {
                return {
                    success: false,
                    message: 'ID de jugador inválido',
                    errors: ['El ID proporcionado no es válido']
                };
            }
            const foto = await this.obtenerFotoUsuario(id_jugador);
            return {
                success: true,
                message: 'Foto obtenida exitosamente',
                foto
            };
        }
        catch (error) {
            console.error('Error al obtener foto de jugador:', error);
            return {
                success: false,
                message: 'Error interno del servidor',
                errors: [error instanceof Error ? error.message : 'Error desconocido']
            };
        }
    }
    // ============================================
    // REGISTRAR LESIÓN
    // ============================================
    static async registrarLesion(dto) {
        try {
            if (!mongoose_1.Types.ObjectId.isValid(dto.id_partido)) {
                return { success: false, message: 'ID de partido inválido', errors: ['El ID proporcionado no es válido'] };
            }
            const partido = await Partido_1.default.findById(dto.id_partido);
            if (!partido) {
                return { success: false, message: 'Partido no encontrado', errors: ['No existe un partido con ese ID'] };
            }
            if (!['en_juego', 'finalizado'].includes(partido.estado)) {
                return { success: false, message: 'No se pueden registrar eventos en este partido', errors: [`Estado actual: ${partido.estado}`] };
            }
            if (partido.acta_cerrada) {
                return { success: false, message: 'El acta está cerrada', errors: ['No se pueden registrar eventos en un acta cerrada'] };
            }
            if (partido.arbitraje.id_arbitro_principal.toString() !== dto.id_arbitro) {
                return { success: false, message: 'No autorizado', errors: ['Solo el árbitro principal puede registrar lesiones'] };
            }
            if (dto.minuto < 0 || dto.minuto > 130) {
                return { success: false, message: 'Minuto inválido', errors: ['El minuto debe estar entre 0 y 130'] };
            }
            if (!dto.gravedad_lesion) {
                return { success: false, message: 'Gravedad requerida', errors: ['Debes indicar la gravedad de la lesión'] };
            }
            if (!dto.zonas_lesion || dto.zonas_lesion.length === 0) {
                return { success: false, message: 'Zonas requeridas', errors: ['Debes marcar al menos una zona lesionada'] };
            }
            const fotoJugador = await this.obtenerFotoUsuario(dto.jugador.id_jugador);
            const ahora = new Date();
            const horaEvento = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
            const nuevoEvento = {
                tipo: 'lesion',
                minuto: dto.minuto,
                hora: horaEvento,
                equipo: dto.equipo,
                jugador: {
                    id_jugador: new mongoose_1.Types.ObjectId(dto.jugador.id_jugador),
                    nombre: dto.jugador.nombre,
                    numero: dto.jugador.numero,
                    foto: fotoJugador,
                },
                datos_adicionales: {
                    gravedad_lesion: dto.gravedad_lesion,
                    zonas_lesion: dto.zonas_lesion,
                    descripcion: dto.descripcion ?? '',
                },
            };
            partido.eventos.push(nuevoEvento);
            if (partido.metadata) {
                partido.metadata.version_acta = (partido.metadata.version_acta || 1) + 1;
            }
            await partido.save();
            return {
                success: true,
                message: `Lesión ${dto.gravedad_lesion} registrada para ${dto.jugador.nombre}`,
                partido,
                evento: nuevoEvento,
            };
        }
        catch (error) {
            console.error('Error al registrar lesión:', error);
            return {
                success: false,
                message: 'Error interno del servidor',
                errors: [error instanceof Error ? error.message : 'Error desconocido'],
            };
        }
    }
}
exports.EventosPartidoService = EventosPartidoService;
