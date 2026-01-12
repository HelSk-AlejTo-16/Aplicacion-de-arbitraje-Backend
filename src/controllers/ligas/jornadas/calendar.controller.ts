import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { JornadaGeneratorService } from '../../../services/ligas/jornadas/jornadaGenerator.service';
import { CalendarSaverService } from '../../../services/ligas/jornadas/calendarSaver.service';
import { IGeneracionPartidosConfig, IRespuestaGeneracion } from '../../../models/types/calendar.types';

    // Instanciamos los servicios fuera de la clase para uso global en el archivo
const jornadaGenerator = new JornadaGeneratorService();
const calendarSaver = new CalendarSaverService();

export class CalendarController {

    /**
     * Endpoint para validar configuración
     */
    async validarConfiguracion(req: Request, res: Response): Promise<void> {
        try {
            const config: IGeneracionPartidosConfig = req.body;
            
            if (!config.id_liga) {
                res.status(400).json({
                    success: false,
                    error: 'El ID de la liga es requerido'
                });
                return;
            }
            
            const validacion = await jornadaGenerator.validarConfiguracionCompleta(config);
            
            res.status(200).json({
                success: validacion.esValido,
                data: validacion.datos_estimados,
                errores: validacion.errores,
                advertencias: validacion.advertencias,
                recomendaciones: this.generarRecomendaciones(validacion)
            });
            
        } catch (error: any) {
            console.error('Error en validarConfiguracion:', error);
            res.status(500).json({
                success: false,
                error: error.message || 'Error al validar configuración'
            });
        }
    }

    /**
     * Endpoint para generar jornadas (previsualización)
     */
    async generarJornadasPreview(req: Request, res: Response): Promise<void> {
        try {
            const config: IGeneracionPartidosConfig = req.body;
            
            // Validar datos requeridos
            if (!config.id_liga || !config.equipos_inscritos) {
                res.status(400).json({
                    success: false,
                    error: 'Faltan datos requeridos: id_liga y equipos_inscritos'
                });
                return;
            }
            
            // Generar jornadas
            const jornadasGeneradas = await jornadaGenerator.generarJornadas(config);
            
            // Formatear para frontend
            const resultado = await calendarSaver.formatearParaFrontend(jornadasGeneradas);
            
            const respuesta: IRespuestaGeneracion = {
                success: true,
                jornadas_generadas: jornadasGeneradas,
                metadata: {
                    total_jornadas: jornadasGeneradas.length,
                    total_partidos: jornadasGeneradas.reduce((sum, j) => sum + j.partidos.length, 0),
                    periodo_cubierto: {
                        inicio: jornadasGeneradas[0]?.fechas.inicio || new Date(),
                        fin: jornadasGeneradas[jornadasGeneradas.length - 1]?.fechas.termino || new Date()
                    },
                    equipos_participantes: config.equipos_inscritos.length,
                    canchas_utilizadas: new Set(
                        jornadasGeneradas.flatMap(j => 
                            j.metadata.canchas_utilizadas
                        )
                    ).size,
                    arbitros_utilizados: new Set(
                        jornadasGeneradas.flatMap(j => 
                            j.metadata.arbitros_utilizados
                        )
                    ).size
                },
                restricciones_aplicadas: [
                    'Descanso mínimo entre partidos',
                    'No doble partido por día por equipo',
                    'Límite de partidos por árbitro',
                    'Restricción de complejo para árbitros'
                ]
            };
            
            res.status(200).json(respuesta);
            
        } catch (error: any) {
            console.error('Error en generarJornadasPreview:', error);
            res.status(500).json({
                success: false,
                error: error.message || 'Error al generar jornadas'
            });
        }
    }

    /**
     * Endpoint para guardar jornadas generadas
     */
    async guardarJornadas(req: Request, res: Response): Promise<void> {
        try {
            const { jornadasGeneradas, idLiga, user } = req.body;
            const usuarioId = user?.id || req.headers['x-user-id'] || 'sistema';
            
            if (!jornadasGeneradas || !idLiga) {
                res.status(400).json({
                    success: false,
                    error: 'Faltan datos requeridos: jornadasGeneradas y idLiga'
                });
                return;
            }
            
            // Validar antes de guardar
            const validacion = await calendarSaver.validarGuardadoJornadas(jornadasGeneradas, idLiga);
            
            if (!validacion.esValido) {
                res.status(400).json({
                    success: false,
                    error: 'No se puede guardar debido a errores de validación',
                    errores: validacion.errores,
                    advertencias: validacion.advertencias
                });
                return;
            }
            
            // Guardar jornadas y partidos
            const resultado = await calendarSaver.guardarJornadas(jornadasGeneradas, idLiga, usuarioId);
            
            if (resultado.success) {
                res.status(201).json({
                    success: true,
                    data: resultado.datos_guardados,
                    message: `Se crearon ${resultado.datos_guardados.jornadas} jornadas con ${resultado.datos_guardados.partidos} partidos`,
                    errores: resultado.errores
                });
            } else {
                res.status(400).json({
                    success: false,
                    error: 'Error al guardar algunas jornadas',
                    data: resultado.datos_guardados,
                    errores: resultado.errores
                });
            }
            
        } catch (error: any) {
            console.error('Error en guardarJornadas:', error);
            res.status(500).json({
                success: false,
                error: error.message || 'Error al guardar jornadas'
            });
        }
    }

    /**
     * Endpoint para generar y guardar en un solo paso
     */
    async generarYGuardarJornadas(req: Request, res: Response): Promise<void> {
        try {
            const config: IGeneracionPartidosConfig = req.body.config || req.body;
            const usuarioId = req.body.user?.id || req.headers['x-user-id'] || 'sistema';
            
            if (!config.id_liga || !config.equipos_inscritos) {
                res.status(400).json({
                    success: false,
                    error: 'Faltan datos requeridos: id_liga y equipos_inscritos'
                });
                return;
            }
            
            // 1. Generar jornadas
            const jornadasGeneradas = await jornadaGenerator.generarJornadas(config);
            
            if (jornadasGeneradas.length === 0) {
                res.status(400).json({
                    success: false,
                    error: 'No se pudieron generar jornadas con la configuración proporcionada'
                });
                return;
            }
            
            // 2. Validar antes de guardar
            const validacion = await calendarSaver.validarGuardadoJornadas(jornadasGeneradas, config.id_liga);
            
            if (!validacion.esValido) {
                res.status(400).json({
                    success: false,
                    error: 'No se puede guardar debido a errores de validación',
                    errores: validacion.errores,
                    advertencias: validacion.advertencias,
                    jornadas_generadas: jornadasGeneradas
                });
                return;
            }
            
            // 3. Guardar en base de datos
            const resultado = await calendarSaver.guardarJornadas(jornadasGeneradas, config.id_liga, usuarioId);
            
            const respuesta = {
                success: resultado.success,
                data: {
                    ...resultado.datos_guardados,
                    periodo_generado: {
                        inicio: jornadasGeneradas[0]?.fechas.inicio,
                        fin: jornadasGeneradas[jornadasGeneradas.length - 1]?.fechas.termino
                    }
                },
                message: resultado.success 
                    ? `Generación y guardado completados exitosamente` 
                    : `Se completó con algunos errores`,
                errores: resultado.errores,
                advertencias: validacion.advertencias
            };
            
            if (resultado.success) {
                res.status(201).json(respuesta);
            } else {
                res.status(207).json(respuesta); // 207 Multi-Status
            }
            
        } catch (error: any) {
            console.error('Error en generarYGuardarJornadas:', error);
            res.status(500).json({
                success: false,
                error: error.message || 'Error al generar y guardar jornadas'
            });
        }
    }

    /**
     * Endpoint para obtener configuración por defecto
     */
    async obtenerConfiguracionDefault(req: Request, res: Response): Promise<void> {
        try {
            const { idLiga } = req.params;
            
            if (!idLiga) {
                res.status(400).json({
                    success: false,
                    error: 'ID de liga es requerido'
                });
                return;
            }
            
            const liga = await mongoose.model('Liga').findById(idLiga);
            
            if (!liga) {
                res.status(404).json({
                    success: false,
                    error: 'Liga no encontrada'
                });
                return;
            }
            
            const configDefault: IGeneracionPartidosConfig = {
                id_liga: idLiga,
                tipo_calendario: liga.tipo_calendario || 'liga',
                
                configuracion_jornadas: {
                    duracion_jornada_dias: 2,
                    dias_semana_jornada: ['sábado', 'domingo'],
                    max_partidos_diarios_equipo: 1,
                    tiempo_minimo_entre_partidos_horas: 24
                },
                
                configuracion_partidos: {
                    duracion_partido_minutos: liga.configuracion?.duracion_partido_minutos || 60,
                    tiempo_entre_partidos_minutos: 30,
                    incluir_tiempo_extra: false,
                    minutos_descanso_mitad: 10
                },
                
                configuracion_arbitraje: {
                    mismo_complejo_arbitro: true,
                    max_partidos_diarios_arbitro: 3,
                    tiempo_descanso_arbitro_minutos: 60,
                    permitir_arbitro_local: false
                },
                
                equipos_inscritos: liga.equipos_inscritos || [],
                categorias_permitidas: liga.categorias_permitidas || [],
                canchas_disponibles: liga.canchas_previstas || [],
                arbitros_disponibles: liga.arbitros_inscritos || [],
                
                periodo_competencia: {
                    fecha_inicio: liga.fechas?.inicio || new Date(),
                    fecha_fin: liga.fechas?.termino || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                    excluir_festivos: true,
                    dias_festivos: []
                },
                
                configuracion_competencia: {
                    formato_liga: 'todos_contra_todos',
                    puntos_por_victoria: liga.configuracion?.puntos_por_victoria || 3,
                    puntos_por_empate: liga.configuracion?.puntos_por_empate || 1,
                    puntos_por_derrota: liga.configuracion?.puntos_por_derrota || 0
                },
                
                restricciones: {
                    evitar_localias_consecutivas: true,
                    max_partidos_consecutivos_local: 3,
                    max_partidos_consecutivos_visitante: 3,
                    balancear_canchas: true,
                    priorizar_horarios: ['tarde']
                }
            };
            
            res.status(200).json({
                success: true,
                data: configDefault,
                message: 'Configuración por defecto generada'
            });
            
        } catch (error: any) {
            console.error('Error en obtenerConfiguracionDefault:', error);
            res.status(500).json({
                success: false,
                error: error.message || 'Error al obtener configuración por defecto'
            });
        }
    }

    /**
     * Genera recomendaciones basadas en validación
     */
    private generarRecomendaciones(validacion: any): string[] {
        const recomendaciones: string[] = [];
        
        if (validacion.datos_estimados.canchas_minimas > 0) {
            recomendaciones.push(`Se recomiendan al menos ${validacion.datos_estimados.canchas_minimas} canchas activas`);
        }
        
        if (validacion.datos_estimados.arbitros_minimos > 0) {
            recomendaciones.push(`Se recomiendan al menos ${validacion.datos_estimados.arbitros_minimos} árbitros disponibles`);
        }
        
        if (validacion.datos_estimados.jornadas_posibles < 10) {
            recomendaciones.push('Considera extender el período de competencia para más jornadas');
        }
        
        return recomendaciones;
    }

    /**
     * Endpoint para cancelar jornadas generadas
     */
    async cancelarJornadas(req: Request, res: Response): Promise<void> {
        try {
            const { idLiga, numerosJornadas } = req.body;
            
            if (!idLiga || !numerosJornadas || !Array.isArray(numerosJornadas)) {
                res.status(400).json({
                    success: false,
                    error: 'ID de liga y lista de números de jornada son requeridos'
                });
                return;
            }
            
            const session = await mongoose.startSession();
            
            try {
                session.startTransaction();
                
                // Cancelar jornadas
                const resultadoJornadas = await mongoose.model('Jornada').updateMany(
                    { 
                        id_liga: idLiga,
                        numero_jornada: { $in: numerosJornadas },
                        estado: { $ne: 'finalizada' }
                    },
                    { 
                        estado: 'cancelada',
                        fecha_actualizacion: new Date()
                    },
                    { session }
                );
                
                // Cancelar partidos de esas jornadas
                const jornadasCanceladas = await mongoose.model('Jornada').find(
                    { 
                        id_liga: idLiga,
                        numero_jornada: { $in: numerosJornadas }
                    },
                    { _id: 1 },
                    { session }
                );
                
                const idsJornadas = jornadasCanceladas.map(j => j._id);
                
                const resultadoPartidos = await mongoose.model('Partido').updateMany(
                    { 
                        id_jornada: { $in: idsJornadas },
                        estado: { $ne: 'finalizado' }
                    },
                    { 
                        estado: 'cancelado',
                        fecha_actualizacion: new Date()
                    },
                    { session }
                );
                
                await session.commitTransaction();
                session.endSession();
                
                res.status(200).json({
                    success: true,
                    data: {
                        jornadas_canceladas: resultadoJornadas.modifiedCount,
                        partidos_cancelados: resultadoPartidos.modifiedCount
                    },
                    message: 'Jornadas y partidos cancelados exitosamente'
                });
                
            } catch (error) {
                await session.abortTransaction();
                session.endSession();
                throw error;
            }
            
        } catch (error: any) {
            console.error('Error en cancelarJornadas:', error);
            res.status(500).json({
                success: false,
                error: error.message || 'Error al cancelar jornadas'
            });
        }
    }
}