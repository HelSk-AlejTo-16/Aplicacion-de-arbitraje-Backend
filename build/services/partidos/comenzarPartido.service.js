"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ComenzarPartidoService = void 0;
const Partido_1 = __importDefault(require("../../models/BD/Partido"));
const Liga_1 = __importDefault(require("../../models/BD/Liga"));
const mongoose_1 = require("mongoose");
// ============================================
// Servicio Principal
// ============================================
class ComenzarPartidoService {
    // ============================================
    // MÉTODO 1: INICIAR PARTIDO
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
            /**
                  // 6. Validar alineaciones
                  const validacionAlineacion = this.validarAlineaciones(partido);
                  if (!validacionAlineacion.valido) {
                    errors.push(...validacionAlineacion.errores);
                  }
            
                  // 7. Validar formato de hora
                  const formatoHoraValido = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(dto.hora_inicio_real);
                  if (!formatoHoraValido) {
                    errors.push('Formato de hora inválido. Use HH:MM');
                  }
            */
            if (errors.length > 0) {
                return { success: false, message: 'Validación fallida', errors };
            }
            // 8. Actualizar partido
            partido.estado = 'en_juego';
            if (!partido.horarios.real) {
                partido.horarios.real = {};
            }
            partido.horarios.real.hora_inicio = dto.hora_inicio_real;
            // ============================================
            // CÁLCULO INTELIGENTE DE HORA DE TÉRMINO ESTIMADA
            // ============================================
            const duracionPartido = liga.configuracion.duracion_partido_minutos;
            const horaTerminoEstimada = this.calcularHoraTermino(dto.hora_inicio_real, duracionPartido);
            // Guardar hora de término estimada
            partido.horarios.programado.hora_termino = horaTerminoEstimada;
            // Calcular diferencia vs hora programada original
            const horaTerminoOriginal = partido.horarios.programado.hora_termino;
            const diferenciaInicio = this.calcularDiferenciaMinutos(partido.horarios.programado.hora_inicio, dto.hora_inicio_real);
            if (diferenciaInicio !== 0 && !partido.horarios.real.motivo_retraso) {
                partido.horarios.real.motivo_retraso =
                    `Inicio con ${Math.abs(diferenciaInicio)} minutos de ${diferenciaInicio > 0 ? 'retraso' : 'adelanto'}`;
            }
            if (dto.condiciones_climaticas) {
                partido.condiciones_climaticas = dto.condiciones_climaticas;
            }
            if (dto.observaciones_inicio) {
                if (!partido.arbitraje.observaciones) {
                    partido.arbitraje.observaciones = '';
                }
                partido.arbitraje.observaciones += `[INICIO] ${dto.observaciones_inicio}\n`;
            }
            // 9. Registrar evento de inicio
            /*partido.eventos.push({
              tipo: 'otro',
              minuto: 0,
              hora: dto.hora_inicio_real,
              equipo: 'local',
              jugador: {
                id_jugador: partido.equipos.local.alineacion_titular[0].id_jugador,
                nombre: 'Sistema',
                numero: 0
              },
              datos_adicionales: {
                descripcion: 'Inicio oficial del partido'
              }
            });
      */
            // 10. Incrementar versión
            if (partido.metadata) {
                partido.metadata.version_acta = (partido.metadata.version_acta || 1) + 1;
            }
            await partido.save();
            return {
                success: true,
                message: 'Partido iniciado exitosamente',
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
            partido.equipos.local.alineacion_titular.length < 7) {
            errores.push('El equipo local debe tener al menos 7 jugadores titulares');
        }
        if (!partido.equipos.visitante.alineacion_titular ||
            partido.equipos.visitante.alineacion_titular.length < 7) {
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
exports.ComenzarPartidoService = ComenzarPartidoService;
