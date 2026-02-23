"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TerminarPartidoService = void 0;
const Partido_1 = __importDefault(require("../../models/BD/Partido"));
const Liga_1 = __importDefault(require("../../models/BD/Liga"));
const mongoose_1 = require("mongoose");
const actualizarEstadisticas_service_1 = require("../usuario/participante/update/actualizarEstadisticas.service");
const torneo_service_1 = require("../ligas/torneos/torneo.service");
class TerminarPartidoService {
    static async finalizarPartido(dto) {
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
            // 2. Buscar partido Y liga (necesitamos la duración configurada)
            const partido = await Partido_1.default.findById(dto.id_partido);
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
            if (partido.arbitraje.id_arbitro_principal.toString() !== dto.id_arbitro) {
                return {
                    success: false,
                    message: 'No autorizado',
                    errors: ['Solo el árbitro principal puede finalizar el partido']
                };
            }
            // 4. Validar estado
            if (partido.estado !== 'en_juego') {
                return {
                    success: false,
                    message: 'El partido no puede ser finalizado',
                    errors: [`El partido debe estar en estado 'en_juego', está en: ${partido.estado}`]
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
            // 6. Validar que haya hora de inicio real
            if (!partido.horarios.real?.hora_inicio) {
                return {
                    success: false,
                    message: 'No se puede finalizar',
                    errors: ['El partido no tiene hora de inicio real registrada']
                };
            }
            // ============================================
            // CÁLCULO INTELIGENTE DE HORA DE TÉRMINO
            // ============================================
            const horaInicio = partido.horarios.real.hora_inicio; // "15:07"
            const duracionProgramada = liga.configuracion.duracion_partido_minutos; // 90
            const tiempoAdicional = dto.tiempo_adicional_total || 0; // 5 (lesiones, etc.)
            // Calcular duración real total
            const duracionReal = duracionProgramada + tiempoAdicional;
            // Calcular hora de término
            let horaTerminoCalculada;
            if (dto.hora_termino_manual) {
                // El árbitro especificó hora manual
                const formatoValido = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(dto.hora_termino_manual);
                if (!formatoValido) {
                    errors.push('Formato de hora manual inválido. Use HH:MM');
                    return { success: false, message: 'Validación fallida', errors };
                }
                horaTerminoCalculada = dto.hora_termino_manual;
            }
            else {
                // Calcular automáticamente
                horaTerminoCalculada = this.calcularHoraTermino(horaInicio, duracionReal);
            }
            // ============================================
            // ACTUALIZAR DATOS DEL PARTIDO
            // ============================================
            partido.estado = 'finalizado';
            partido.horarios.real.hora_termino = horaTerminoCalculada;
            partido.horarios.real.duracion_real = duracionReal;
            if (tiempoAdicional > 0) {
                partido.horarios.real.tiempo_adicional = tiempoAdicional;
            }
            // Calcular si hubo retraso
            const horaTerminoProgramada = partido.horarios.programado.hora_termino;
            const diferenciaMinutos = this.calcularDiferenciaMinutos(horaTerminoProgramada, horaTerminoCalculada);
            if (diferenciaMinutos !== 0) {
                partido.horarios.real.motivo_retraso =
                    `Diferencia de ${Math.abs(diferenciaMinutos)} minutos ${diferenciaMinutos > 0 ? 'tarde' : 'temprano'}`;
            }
            // ============================================
            // CALCULAR ESTADÍSTICAS FINALES
            // ============================================
            const estadisticas = this.calcularEstadisticasFinales(partido);
            // Actualizar estadísticas de jugadores basadas en eventos
            for (const jugador of partido.equipos.local.alineacion_titular) {
                const stats = estadisticas.jugadores.get(jugador.id_jugador.toString());
                if (stats) {
                    jugador.estadisticas = stats;
                }
            }
            for (const jugador of partido.equipos.visitante.alineacion_titular) {
                const stats = estadisticas.jugadores.get(jugador.id_jugador.toString());
                if (stats) {
                    jugador.estadisticas = stats;
                }
            }
            // Actualizar resultado final
            partido.resultado.goles_local = estadisticas.goles_local;
            partido.resultado.goles_visitante = estadisticas.goles_visitante;
            // ============================================
            // OBSERVACIONES Y CIERRE
            // ============================================
            if (dto.observaciones_cierre) {
                if (!partido.arbitraje.observaciones) {
                    partido.arbitraje.observaciones = '';
                }
                partido.arbitraje.observaciones += `[FINAL] ${dto.observaciones_cierre}\n`;
            }
            // Registrar evento de finalización
            partido.eventos.push({
                tipo: 'otro',
                minuto: duracionProgramada,
                hora: horaTerminoCalculada,
                equipo: 'local',
                jugador: {
                    id_jugador: partido.equipos.local.alineacion_titular[0].id_jugador,
                    nombre: 'Sistema',
                    numero: 99
                },
                datos_adicionales: {
                    descripcion: `Final del partido - Resultado: ${estadisticas.goles_local}-${estadisticas.goles_visitante}`
                }
            });
            // Cerrar acta si se solicita
            if (dto.cerrar_acta === true) {
                partido.acta_cerrada = true;
            }
            // Incrementar versión
            if (partido.metadata) {
                partido.metadata.version_acta = (partido.metadata.version_acta || 1) + 1;
            }
            await partido.save();
            // ============================================
            // HOOK TORNEO: Verificar si avanza ronda automáticamente
            // ============================================
            const ligas = await Liga_1.default.findById(partido.id_liga).select('tipo_competencia');
            if (ligas?.tipo_competencia === 'torneo' && dto.cerrar_acta === true) {
                // Fire-and-forget: no bloquea la respuesta al árbitro
                torneo_service_1.torneoService
                    .verificarYAvanzarSiCompleta(partido._id.toString())
                    .then(() => console.log(`Verificación ronda torneo OK para partido ${partido._id}`))
                    .catch((err) => console.error(`Error avanzando ronda torneo para partido ${partido._id}:`, err.message));
            }
            const resultadoEstadisticas = await actualizarEstadisticas_service_1.ActualizarEstadisticasService
                .actualizarEstadisticasCompletas(partido._id.toString());
            return {
                success: true,
                message: dto.cerrar_acta
                    ? 'Partido finalizado y acta cerrada exitosamente'
                    : 'Partido finalizado exitosamente',
                partido,
                metadata: {
                    duracion_programada: duracionProgramada,
                    duracion_real: duracionReal,
                    diferencia_minutos: diferenciaMinutos,
                    hora_termino_calculada: horaTerminoCalculada
                }
            };
        }
        catch (error) {
            console.error('Error al finalizar partido:', error);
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
                minutos_jugados: jugador.es_titular ? 90 : 0 // Default, se ajustará con cambios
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
                    // Asistencia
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
                    // Ajustar minutos jugados (simplificado)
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
    static async puedeFinalizarPartido(id_partido) {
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
            if (partido.estado !== 'en_juego') {
                razones.push(`El partido está en estado '${partido.estado}', debe estar en 'programado'`);
            }
            // Verificar acta cerrada
            if (partido.acta_cerrada) {
                razones.push('El acta del partido está cerrada');
            }
            // Validar alineaciones
            const validacion = this.validarAlineaciones(partido);
            if (!validacion.valido) {
                razones.push(...validacion.errores);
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
     * Valida alineaciones
     */
    static validarAlineaciones(partido) {
        const errores = [];
        if (!partido.equipos.local.alineacion_titular ||
            partido.equipos.local.alineacion_titular.length < 1) {
            errores.push('El equipo local debe tener al menos 7 jugadores titulares');
        }
        if (!partido.equipos.visitante.alineacion_titular ||
            partido.equipos.visitante.alineacion_titular.length < 1) {
            errores.push('El equipo visitante debe tener al menos 7 jugadores titulares');
        }
        const capitanLocal = partido.equipos.local.alineacion_titular.some(j => j.capitán);
        const capitanVisitante = partido.equipos.visitante.alineacion_titular.some(j => j.capitán);
        if (!capitanLocal) {
            errores.push('El equipo local debe tener un capitán designado');
        }
        if (!capitanVisitante) {
            errores.push('El equipo visitante debe tener un capitán designado');
        }
        return {
            valido: errores.length === 0,
            errores
        };
    }
}
exports.TerminarPartidoService = TerminarPartidoService;
