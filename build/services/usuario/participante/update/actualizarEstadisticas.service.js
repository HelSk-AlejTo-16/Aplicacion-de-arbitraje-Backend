"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActualizarEstadisticasService = void 0;
// services/partidos/actualizarEstadisticas.service.ts
const mongoose_1 = require("mongoose");
const Partido_1 = __importDefault(require("../../../../models/BD/Partido"));
const Liga_1 = __importDefault(require("../../../../models/BD/Liga"));
const Equipo_1 = __importDefault(require("../../../../models/BD/Equipo"));
const JugadorEquipo_model_1 = __importDefault(require("../../../../models/BD/relation/JugadorEquipo.model"));
const EstadisticasLiga_1 = __importDefault(require("../../../../models/BD/relation/EstadisticasLiga"));
// ============================================
// SERVICIO DE ACTUALIZACIÓN DE ESTADÍSTICAS
// ============================================
class ActualizarEstadisticasService {
    /**
     * Método principal que actualiza TODAS las estadísticas después de finalizar un partido
     */
    static async actualizarEstadisticasCompletas(id_partido) {
        try {
            console.log(`📊 Iniciando actualización de estadísticas para partido ${id_partido}`);
            // 1. Validar que el partido existe y está finalizado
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
            if (partido.estado !== 'finalizado') {
                return {
                    success: false,
                    message: 'El partido no está finalizado',
                    errors: ['Solo se actualizan estadísticas de partidos finalizados']
                };
            }
            // 2. Obtener liga para configuración de puntos
            const liga = await Liga_1.default.findById(partido.id_liga);
            if (!liga) {
                return {
                    success: false,
                    message: 'Liga no encontrada',
                    errors: ['No se pudo obtener configuración de puntos']
                };
            }
            // 3. Extraer estadísticas del partido
            const estadisticasPartido = this.extraerEstadisticasPartido(partido);
            // 4. Actualizar estadísticas de equipos
            const resultadoEquipos = await this.actualizarEstadisticasEquipos(partido, liga, estadisticasPartido);
            if (!resultadoEquipos.success) {
                return {
                    success: false,
                    message: 'Error al actualizar estadísticas de equipos',
                    errors: resultadoEquipos.errors
                };
            }
            // 5. Actualizar estadísticas de jugadores
            const resultadoJugadores = await this.actualizarEstadisticasJugadores(partido, estadisticasPartido);
            if (!resultadoJugadores.success) {
                return {
                    success: false,
                    message: 'Error al actualizar estadísticas de jugadores',
                    errors: resultadoJugadores.errors
                };
            }
            console.log(`✅ Estadísticas actualizadas correctamente para partido ${id_partido}`);
            return {
                success: true,
                message: 'Estadísticas actualizadas exitosamente',
                detalles: {
                    equipos_actualizados: resultadoEquipos.equipos_actualizados || 0,
                    jugadores_actualizados: resultadoJugadores.jugadores_actualizados || 0,
                    errores: [
                        ...(resultadoEquipos.errores || []),
                        ...(resultadoJugadores.errores || [])
                    ]
                }
            };
        }
        catch (error) {
            console.error('❌ Error al actualizar estadísticas:', error);
            return {
                success: false,
                message: 'Error interno del servidor',
                errors: [error instanceof Error ? error.message : 'Error desconocido']
            };
        }
    }
    // ============================================
    // MÉTODO 1: EXTRAER ESTADÍSTICAS DEL PARTIDO
    // ============================================
    static extraerEstadisticasPartido(partido) {
        const estadisticasJugadores = new Map();
        // Inicializar todos los jugadores que participaron
        const todosJugadores = [
            ...partido.equipos.local.alineacion_titular,
            ...partido.equipos.local.suplentes,
            ...partido.equipos.visitante.alineacion_titular,
            ...partido.equipos.visitante.suplentes
        ];
        for (const jugador of todosJugadores) {
            const esLocal = partido.equipos.local.alineacion_titular.some(j => j.id_jugador.toString() === jugador.id_jugador.toString()) || partido.equipos.local.suplentes.some(j => j.id_jugador.toString() === jugador.id_jugador.toString());
            estadisticasJugadores.set(jugador.id_jugador.toString(), {
                id_jugador: jugador.id_jugador,
                id_equipo: esLocal
                    ? partido.equipos.local.id_equipo
                    : partido.equipos.visitante.id_equipo,
                goles: jugador.estadisticas?.goles || 0,
                asistencias: jugador.estadisticas?.asistencias || 0,
                minutos_jugados: jugador.estadisticas?.minutos_jugados || 0,
                tarjetas_amarillas: 0,
                tarjetas_rojas: 0,
                faltas: 0
            });
        }
        // Contadores de equipo
        let tarjetas_amarillas_local = 0;
        let tarjetas_rojas_local = 0;
        let tarjetas_amarillas_visitante = 0;
        let tarjetas_rojas_visitante = 0;
        let faltas_local = 0;
        let faltas_visitante = 0;
        // Procesar eventos para estadísticas adicionales
        for (const evento of partido.eventos) {
            const jugadorId = evento.jugador.id_jugador.toString();
            const stats = estadisticasJugadores.get(jugadorId);
            switch (evento.tipo) {
                case 'tarjeta_amarilla':
                    if (stats && !evento.datos_adicionales?.es_entrenador) {
                        stats.tarjetas_amarillas++;
                    }
                    if (evento.equipo === 'local') {
                        tarjetas_amarillas_local++;
                    }
                    else {
                        tarjetas_amarillas_visitante++;
                    }
                    break;
                case 'tarjeta_roja':
                    if (stats && !evento.datos_adicionales?.es_entrenador) {
                        stats.tarjetas_rojas++;
                    }
                    if (evento.equipo === 'local') {
                        tarjetas_rojas_local++;
                    }
                    else {
                        tarjetas_rojas_visitante++;
                    }
                    break;
                case 'falta':
                    if (stats) {
                        stats.faltas++;
                    }
                    if (evento.equipo === 'local') {
                        faltas_local++;
                    }
                    else {
                        faltas_visitante++;
                    }
                    break;
            }
        }
        return {
            jugadores: estadisticasJugadores,
            tarjetas_amarillas_local,
            tarjetas_rojas_local,
            tarjetas_amarillas_visitante,
            tarjetas_rojas_visitante,
            faltas_local,
            faltas_visitante
        };
    }
    // ============================================
    // MÉTODO 2: ACTUALIZAR ESTADÍSTICAS DE EQUIPOS
    // ============================================
    static async actualizarEstadisticasEquipos(partido, liga, estadisticas) {
        try {
            const golesLocal = partido.resultado.goles_local;
            const golesVisitante = partido.resultado.goles_visitante;
            // Determinar resultado y puntos
            let puntosLocal = 0;
            let puntosVisitante = 0;
            let resultadoLocal;
            let resultadoVisitante;
            if (golesLocal > golesVisitante) {
                puntosLocal = liga.configuracion.puntos_por_victoria;
                puntosVisitante = liga.configuracion.puntos_por_derrota;
                resultadoLocal = 'ganado';
                resultadoVisitante = 'perdido';
            }
            else if (golesLocal < golesVisitante) {
                puntosLocal = liga.configuracion.puntos_por_derrota;
                puntosVisitante = liga.configuracion.puntos_por_victoria;
                resultadoLocal = 'perdido';
                resultadoVisitante = 'ganado';
            }
            else {
                puntosLocal = liga.configuracion.puntos_por_empate;
                puntosVisitante = liga.configuracion.puntos_por_empate;
                resultadoLocal = 'empatado';
                resultadoVisitante = 'empatado';
            }
            // Actualizar equipo local
            const equipoLocal = await Equipo_1.default.findByIdAndUpdate(partido.equipos.local.id_equipo, {
                $inc: {
                    'estadisticas.partidos_jugados': 1,
                    [`estadisticas.partidos_${resultadoLocal}s`]: 1,
                    'estadisticas.goles_favor': golesLocal,
                    'estadisticas.goles_contra': golesVisitante,
                    'estadisticas.puntos': puntosLocal,
                    'estadisticas.disciplina.tarjetas_amarillas': estadisticas.tarjetas_amarillas_local,
                    'estadisticas.disciplina.tarjetas_rojas': estadisticas.tarjetas_rojas_local
                }
            }, { new: true });
            if (equipoLocal) {
                await EstadisticasLiga_1.default.findOneAndUpdate({ id_liga: partido.id_liga, id_equipo: equipoLocal._id }, {
                    $setOnInsert: { clave_organizacion: equipoLocal.clave_organizacion },
                    $inc: {
                        'estadisticas.partidos_jugados': 1,
                        [`estadisticas.partidos_${resultadoLocal}s`]: 1,
                        'estadisticas.goles_favor': golesLocal,
                        'estadisticas.goles_contra': golesVisitante,
                        'estadisticas.puntos': puntosLocal,
                        'estadisticas.disciplina.tarjetas_amarillas': estadisticas.tarjetas_amarillas_local,
                        'estadisticas.disciplina.tarjetas_rojas': estadisticas.tarjetas_rojas_local
                    }
                }, { upsert: true, new: true });
            }
            console.log(`✅ Estadísticas de equipo local actualizadas: ${partido.equipos.local.nombre}`);
            // Actualizar equipo visitante
            const equipoVisitante = await Equipo_1.default.findByIdAndUpdate(partido.equipos.visitante.id_equipo, {
                $inc: {
                    'estadisticas.partidos_jugados': 1,
                    [`estadisticas.partidos_${resultadoVisitante}s`]: 1,
                    'estadisticas.goles_favor': golesVisitante,
                    'estadisticas.goles_contra': golesLocal,
                    'estadisticas.puntos': puntosVisitante,
                    'estadisticas.disciplina.tarjetas_amarillas': estadisticas.tarjetas_amarillas_visitante,
                    'estadisticas.disciplina.tarjetas_rojas': estadisticas.tarjetas_rojas_visitante
                }
            }, { new: true });
            if (equipoVisitante) {
                await EstadisticasLiga_1.default.findOneAndUpdate({ id_liga: partido.id_liga, id_equipo: equipoVisitante._id }, {
                    $setOnInsert: { clave_organizacion: equipoVisitante.clave_organizacion },
                    $inc: {
                        'estadisticas.partidos_jugados': 1,
                        [`estadisticas.partidos_${resultadoVisitante}s`]: 1,
                        'estadisticas.goles_favor': golesVisitante,
                        'estadisticas.goles_contra': golesLocal,
                        'estadisticas.puntos': puntosVisitante,
                        'estadisticas.disciplina.tarjetas_amarillas': estadisticas.tarjetas_amarillas_visitante,
                        'estadisticas.disciplina.tarjetas_rojas': estadisticas.tarjetas_rojas_visitante
                    }
                }, { upsert: true, new: true });
            }
            console.log(`✅ Estadísticas de equipo visitante actualizadas: ${partido.equipos.visitante.nombre}`);
            return {
                success: true,
                equipos_actualizados: 2
            };
        }
        catch (error) {
            console.error('❌ Error al actualizar estadísticas de equipos:', error);
            return {
                success: false,
                errors: [error instanceof Error ? error.message : 'Error desconocido al actualizar equipos']
            };
        }
    }
    // ============================================
    // MÉTODO 3: ACTUALIZAR ESTADÍSTICAS DE JUGADORES
    // ============================================
    static async actualizarEstadisticasJugadores(partido, estadisticasPartido) {
        const errores = [];
        let jugadoresActualizados = 0;
        try {
            // Procesar cada jugador que participó
            for (const [jugadorId, stats] of estadisticasPartido.jugadores) {
                try {
                    // Buscar el registro JugadorEquipoModel
                    const jugadorEquipo = await JugadorEquipo_model_1.default.findOne({
                        id_jugador: stats.id_jugador,
                        id_equipo: stats.id_equipo,
                        estado: 'activo'
                    });
                    if (!jugadorEquipo) {
                        errores.push(`No se encontró registro activo de JugadorEquipoModel para jugador ${jugadorId} en equipo ${stats.id_equipo}`);
                        continue;
                    }
                    // Actualizar estadísticas del jugador
                    await JugadorEquipo_model_1.default.findByIdAndUpdate(jugadorEquipo._id, {
                        $inc: {
                            'estadisticas.partidos_jugados': 1,
                            'estadisticas.goles': stats.goles,
                            'estadisticas.asistencias': stats.asistencias,
                            'estadisticas.minutos_jugados': stats.minutos_jugados,
                            'estadisticas.tarjetas_amarillas': stats.tarjetas_amarillas,
                            'estadisticas.tarjetas_rojas': stats.tarjetas_rojas,
                            'estadisticas.faltas': stats.faltas
                        }
                    });
                    jugadoresActualizados++;
                    console.log(`✅ Estadísticas actualizadas para jugador ${jugadorId}: ` +
                        `${stats.goles} goles, ${stats.asistencias} asistencias, ${stats.minutos_jugados} min`);
                }
                catch (error) {
                    const errorMsg = error instanceof Error ? error.message : 'Error desconocido';
                    errores.push(`Error al actualizar jugador ${jugadorId}: ${errorMsg}`);
                    console.error(`❌ Error al actualizar jugador ${jugadorId}:`, error);
                }
            }
            if (errores.length > 0) {
                console.warn(`⚠️  Se encontraron ${errores.length} errores al actualizar jugadores`);
            }
            return {
                success: true,
                jugadores_actualizados: jugadoresActualizados,
                errores: errores.length > 0 ? errores : undefined
            };
        }
        catch (error) {
            console.error('❌ Error crítico al actualizar estadísticas de jugadores:', error);
            return {
                success: false,
                errors: [error instanceof Error ? error.message : 'Error crítico al actualizar jugadores']
            };
        }
    }
    // ============================================
    // MÉTODO 4: VERIFICAR ESTADÍSTICAS (OPCIONAL - PARA DEBUG)
    // ============================================
    static async verificarEstadisticas(id_partido) {
        try {
            if (!mongoose_1.Types.ObjectId.isValid(id_partido)) {
                return {
                    success: false,
                    errors: ['ID de partido inválido']
                };
            }
            const partido = await Partido_1.default.findById(id_partido);
            if (!partido) {
                return {
                    success: false,
                    errors: ['Partido no encontrado']
                };
            }
            const estadisticas = this.extraerEstadisticasPartido(partido);
            return {
                success: true,
                data: {
                    partido_id: id_partido,
                    estado: partido.estado,
                    resultado: {
                        local: partido.resultado.goles_local,
                        visitante: partido.resultado.goles_visitante
                    },
                    jugadores: Array.from(estadisticas.jugadores.values()).map(j => ({
                        id: j.id_jugador.toString(),
                        goles: j.goles,
                        asistencias: j.asistencias,
                        minutos: j.minutos_jugados,
                        tarjetas_amarillas: j.tarjetas_amarillas,
                        tarjetas_rojas: j.tarjetas_rojas,
                        faltas: j.faltas
                    })),
                    disciplina: {
                        local: {
                            amarillas: estadisticas.tarjetas_amarillas_local,
                            rojas: estadisticas.tarjetas_rojas_local,
                            faltas: estadisticas.faltas_local
                        },
                        visitante: {
                            amarillas: estadisticas.tarjetas_amarillas_visitante,
                            rojas: estadisticas.tarjetas_rojas_visitante,
                            faltas: estadisticas.faltas_visitante
                        }
                    }
                }
            };
        }
        catch (error) {
            return {
                success: false,
                errors: [error instanceof Error ? error.message : 'Error desconocido']
            };
        }
    }
}
exports.ActualizarEstadisticasService = ActualizarEstadisticasService;
