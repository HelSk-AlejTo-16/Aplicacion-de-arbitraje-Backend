import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { JornadaGeneratorService } from '../../../services/ligas/jornadas/jornadaGenerator.service';
import { CalendarSaverService } from '../../../services/ligas/jornadas/calendarSaver.service';
import {
    IGeneracionPartidosConfig,
    IRespuestaGeneracion,
    IValidacionResult,
    IJornadaGenerada
} from '../../../models/types/calendar.types';
import BracketTorneo from '../../../models/BD/BracketTorneo';
import { torneoService } from '../../../services/ligas/torneos/torneo.service';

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

            const validacion: IValidacionResult = await jornadaGenerator.validarConfiguracionCompleta(config);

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
            if (!config.id_liga) {
                res.status(400).json({
                    success: false,
                    error: 'Faltan datos requeridos: id_liga es requerido'
                });
                return;
            }

            // Generar jornadas
            const jornadasGeneradas: IJornadaGenerada[] = await jornadaGenerator.generarJornadas(config);

            if (jornadasGeneradas.length === 0) {
                res.status(400).json({
                    success: false,
                    error: 'No se pudieron generar jornadas con la configuración proporcionada',
                    message: 'Verifica que haya suficientes equipos, canchas y árbitros disponibles'
                });
                return;
            }

            // Calcular estadísticas por categoría
            const partidosPorCategoria = new Map<string, number>();
            let totalPartidos = 0;

            jornadasGeneradas.forEach(jornada => {
                jornada.categorias.forEach(categoria => {
                    const actual = partidosPorCategoria.get(categoria.id_categoria) || 0;
                    partidosPorCategoria.set(categoria.id_categoria, actual + categoria.total_partidos!);
                    totalPartidos += categoria.total_partidos!;
                });
            });

            const respuesta: IRespuestaGeneracion = {
                success: true,
                jornadas_generadas: jornadasGeneradas,
                metadata: {
                    total_jornadas: jornadasGeneradas.length,
                    total_partidos: totalPartidos,
                    partidos_por_categoria: partidosPorCategoria,
                    periodo_cubierto: {
                        inicio: jornadasGeneradas[0]?.fechas.inicio || new Date(),
                        fin: jornadasGeneradas[jornadasGeneradas.length - 1]?.fechas.termino || new Date()
                    },
                },
                restricciones_aplicadas: [
                    'Descanso mínimo entre partidos',
                    'No doble partido por día por equipo',
                    'Límite de partidos por árbitro',
                    'Restricción de complejo para árbitros',
                    'Organización por categorías'
                ]
            };

            res.status(200).json(respuesta);

        } catch (error: any) {
            console.error('Error en generarJornadasPreview:', error);
            res.status(500).json({
                success: false,
                error: error.message || 'Error al generar jornadas',
                detalles: error.details || 'Error desconocido en la generación de jornadas'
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

            console.log(jornadasGeneradas);
            console.log(idLiga);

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
                console.log('No se puede guardar debido a errores de validación');
                return;
            }

            // Guardar jornadas y partidos
            const resultado = await calendarSaver.guardarJornadas(jornadasGeneradas, idLiga, usuarioId);

            if (resultado.success) {
                res.status(201).json({
                    success: true,
                    data: resultado.datos_guardados,
                    message: `Se crearon ${resultado.datos_guardados.jornadas} jornadas con ${resultado.datos_guardados.partidos} partidos`,
                    errores: resultado.errores,
                    detalles: `Partidos organizados por ${jornadasGeneradas[0]?.categorias.length || 0} categorías`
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

            if (!config.id_liga) {
                res.status(400).json({
                    success: false,
                    error: 'Faltan datos requeridos: id_liga es requerido'
                });
                return;
            }

            // 1. Generar jornadas
            const jornadasGeneradas = await jornadaGenerator.generarJornadas(config);

            if (jornadasGeneradas.length === 0) {
                res.status(400).json({
                    success: false,
                    error: 'No se pudieron generar jornadas con la configuración proporcionada',
                    message: 'Verifica la configuración y disponibilidad de recursos'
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

            // Calcular partidos por categoría
            const partidosPorCategoria = new Map<string, number>();
            let totalPartidos = 0;

            jornadasGeneradas.forEach(jornada => {
                jornada.categorias.forEach(categoria => {
                    const actual = partidosPorCategoria.get(categoria.id_categoria) || 0;
                    partidosPorCategoria.set(categoria.id_categoria, actual + categoria.total_partidos!);
                    totalPartidos += categoria.total_partidos!;
                });
            });

            const respuesta = {
                success: resultado.success,
                data: {
                    ...resultado.datos_guardados,
                    periodo_generado: {
                        inicio: jornadasGeneradas[0]?.fechas.inicio,
                        fin: jornadasGeneradas[jornadasGeneradas.length - 1]?.fechas.termino
                    },
                    categorias_generadas: Array.from(partidosPorCategoria.entries()).map(([categoria, partidos]) => ({
                        categoria,
                        partidos
                    })),
                    total_partidos: totalPartidos
                },
                message: resultado.success
                    ? `Generación y guardado completados exitosamente`
                    : `Se completó con algunos errores`,
                errores: resultado.errores,
                advertencias: validacion.advertencias,
                jornadas_generadas: resultado.success ? undefined : jornadasGeneradas // Solo enviar si hay errores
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
                error: error.message || 'Error al generar y guardar jornadas',
                detalles: error.stack || 'Error desconocido'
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

            // Obtener categorías de la liga
            const categoriasLiga = liga.categorias_permitidas || [];

            const configDefault: IGeneracionPartidosConfig = {
                id_liga: idLiga,
                tipo_calendario: liga.tipo_calendario || 'liga',

                // Configuración de jornadas
                configuracion_jornadas: {
                    duracion_jornada_dias: 2,
                    dias_semana_jornada: ['sábado', 'domingo'],
                    max_partidos_diarios_equipo: 1,
                    tiempo_minimo_entre_partidos_horas: 24
                },

                // Configuración de partidos individuales
                configuracion_partidos: {
                    duracion_partido_minutos: liga.configuracion?.duracion_partido_minutos || 60,
                    tiempo_entre_partidos_minutos: 30,
                    incluir_tiempo_extra: false,
                    minutos_descanso_mitad: 10
                },

                // Configuración de árbitros
                configuracion_arbitraje: {
                    mismo_complejo_arbitro: true,
                    max_partidos_diarios_arbitro: 3,
                    tiempo_descanso_arbitro_minutos: 60,
                    permitir_arbitro_local: false
                },

                // Período de la competencia
                periodo_competencia: {
                    fecha_inicio: liga.fechas?.inicio || new Date(),
                    fecha_fin: liga.fechas?.termino || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                    excluir_festivos: true,
                    dias_festivos: []
                },

                // Configuración específica por tipo de competencia
                configuracion_competencia: {
                    formato_liga: 'todos_contra_todos',
                    puntos_por_victoria: liga.configuracion?.puntos_por_victoria || 3,
                    puntos_por_empate: liga.configuracion?.puntos_por_empate || 1,
                    puntos_por_derrota: liga.configuracion?.puntos_por_derrota || 0
                },

                // Restricciones adicionales
                restricciones: {
                    evitar_localias_consecutivas: true,
                    max_partidos_consecutivos_local: 3,
                    max_partidos_consecutivos_visitante: 3,
                    balancear_canchas: true,
                    priorizar_horarios: ['tarde']
                }
            };

            // Si la liga tiene categorías, agregar información relevante
            const infoCategorias = categoriasLiga.length > 0 ? {
                categorias_disponibles: categoriasLiga,
                total_categorias: categoriasLiga.length,
                nota: 'Los equipos se organizarán automáticamente por categoría'
            } : {};

            res.status(200).json({
                success: true,
                data: configDefault,
                metadata: infoCategorias,
                message: categoriasLiga.length > 0
                    ? `Configuración por defecto generada para ${categoriasLiga.length} categorías`
                    : 'Configuración por defecto generada'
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
    private generarRecomendaciones(validacion: IValidacionResult): string[] {
        const recomendaciones: string[] = [];

        if (validacion.datos_estimados.recursos_necesarios.canchas_minimas > 0) {
            recomendaciones.push(`Se recomiendan al menos ${validacion.datos_estimados.recursos_necesarios.canchas_minimas} canchas activas`);
        }

        if (validacion.datos_estimados.recursos_necesarios.arbitros_minimos > 0) {
            recomendaciones.push(`Se recomiendan al menos ${validacion.datos_estimados.recursos_necesarios.arbitros_minimos} árbitros disponibles`);
        }

        if (validacion.datos_estimados.jornadas_posibles < 10) {
            recomendaciones.push('Considera extender el período de competencia para más jornadas');
        }

        // Recomendaciones específicas por categoría
        if (validacion.datos_estimados.partidos_por_categoria && validacion.datos_estimados.partidos_por_categoria.size > 0) {
            validacion.datos_estimados.partidos_por_categoria.forEach((partidos, categoria) => {
                if (partidos < 5) {
                    recomendaciones.push(`Categoría ${categoria}: pocos partidos programados (${partidos}), verifica equipos inscritos`);
                }
            });
        }

        // Si hay advertencias sobre categorías
        validacion.advertencias.forEach(advertencia => {
            if (advertencia.includes('Categoría') && advertencia.includes('solo')) {
                recomendaciones.push(advertencia.replace('advertencia', 'recomendación'));
            }
        });

        return recomendaciones;
    }

    /**
     * Endpoint para cancelar jornadas generadas
     */
    async cancelarJornadas(req: Request, res: Response): Promise<void> {
        try {
            const { idLiga, numerosJornadas, categorias } = req.body;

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

                // Opcional: filtrar por categorías si se proporcionan
                const filtroCategorias = categorias && Array.isArray(categorias) && categorias.length > 0
                    ? { 'categoria.nombre': { $in: categorias } }
                    : {};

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

                // Cancelar partidos de esas jornadas (opcionalmente por categoría)
                const jornadasCanceladas = await mongoose.model('Jornada').find(
                    {
                        id_liga: idLiga,
                        numero_jornada: { $in: numerosJornadas }
                    },
                    { _id: 1 },
                    { session }
                );

                const idsJornadas = jornadasCanceladas.map(j => j._id);

                const filtroPartidos = {
                    id_jornada: { $in: idsJornadas },
                    estado: { $ne: 'finalizado' },
                    ...filtroCategorias
                };

                const resultadoPartidos = await mongoose.model('Partido').updateMany(
                    filtroPartidos,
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
                        partidos_cancelados: resultadoPartidos.modifiedCount,
                        categorias_afectadas: categorias || 'todas'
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

    /**
     * Endpoint para obtener estadísticas de generación por categoría
     */
    async obtenerEstadisticasGeneracion(req: Request, res: Response): Promise<void> {
        try {
            const { idLiga } = req.params;

            if (!idLiga) {
                res.status(400).json({
                    success: false,
                    error: 'ID de liga es requerido'
                });
                return;
            }

            // Obtener información de la liga
            const liga = await mongoose.model('Liga').findById(idLiga);
            if (!liga) {
                res.status(404).json({
                    success: false,
                    error: 'Liga no encontrada'
                });
                return;
            }

            // Obtener jornadas programadas
            const jornadasProgramadas = await mongoose.model('Jornada').find({
                id_liga: idLiga,
                estado: { $in: ['programada', 'en_curso'] }
            });

            // Obtener partidos por categoría
            const partidos = await mongoose.model('Partido').aggregate([
                { $match: { id_liga: new mongoose.Types.ObjectId(idLiga) } },
                {
                    $group: {
                        _id: '$categoria.nombre',
                        total: { $sum: 1 },
                        programados: {
                            $sum: {
                                $cond: [{ $in: ['$estado', ['programado', 'en_curso']] }, 1, 0]
                            }
                        },
                        finalizados: {
                            $sum: {
                                $cond: [{ $eq: ['$estado', 'finalizado'] }, 1, 0]
                            }
                        },
                        cancelados: {
                            $sum: {
                                $cond: [{ $eq: ['$estado', 'cancelado'] }, 1, 0]
                            }
                        }
                    }
                },
                { $sort: { _id: 1 } }
            ]);

            const estadisticas = {
                liga: {
                    nombre: liga.nombre,
                    tipo: liga.tipo_calendario,
                    categorias: liga.categorias_permitidas || []
                },
                jornadas: {
                    total: jornadasProgramadas.length,
                    programadas: jornadasProgramadas.filter(j => j.estado === 'programada').length,
                    en_curso: jornadasProgramadas.filter(j => j.estado === 'en_curso').length
                },
                partidos_por_categoria: partidos.map(p => ({
                    categoria: p._id || 'Sin categoría',
                    total: p.total,
                    programados: p.programados,
                    finalizados: p.finalizados,
                    cancelados: p.cancelados,
                    porcentaje_completado: p.total > 0 ? Math.round((p.finalizados / p.total) * 100) : 0
                }))
            };

            res.status(200).json({
                success: true,
                data: estadisticas,
                message: 'Estadísticas obtenidas exitosamente'
            });

        } catch (error: any) {
            console.error('Error en obtenerEstadisticasGeneracion:', error);
            res.status(500).json({
                success: false,
                error: error.message || 'Error al obtener estadísticas'
            });
        }
    }

    // Agregar estos métodos a tu CalendarController existente

    async crearBracketsVacios(req: Request, res: Response): Promise<void> {
        try {
            const { idLiga } = req.params;
            const { categorias } = req.body;
            // categorias: [{ id_categoria: string, num_equipos: number }]

            const brackets = await torneoService.crearBracketsVacios(idLiga, categorias);

            res.json({ success: true, message: 'Brackets creados', data: brackets });
        } catch (error: any) {
            res.status(400).json({ success: false, message: error.message });
            console.error('Error en crearBracketsVacios:', error);
        }
    }

    async getBracketTorneo(req: Request, res: Response): Promise<void> {
        try {
            const { idLiga, idCategoria } = req.params;
            const bracket = await torneoService.obtenerBracket(idLiga, idCategoria);
            if (!bracket) {
                res.status(404).json({ success: false, message: 'Bracket no encontrado' });
                return;
            }
            res.json({ success: true, data: bracket });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    async asignarEquiposPartido(req: Request, res: Response): Promise<void> {
        try {
            const { idPartido } = req.params;
            const { equipo_local, equipo_visitante } = req.body;
            await torneoService.asignarEquiposPartido(idPartido, { equipo_local, equipo_visitante });
            res.json({ success: true, message: 'Equipos asignados' });
        } catch (error: any) {
            res.status(400).json({ success: false, message: error.message });
            console.error('Error en asignarEquiposPartido:', error);
        }
    }

    async asignarRecursosPartido(req: Request, res: Response): Promise<void> {
        try {
            const { idPartido } = req.params;
            await torneoService.asignarRecursosPartido(idPartido, req.body);
            res.json({ success: true, message: 'Recursos asignados' });
        } catch (error: any) {
            res.status(400).json({ success: false, message: error.message });
        }
    }

    async getEquiposDisponibles(req: Request, res: Response): Promise<void> {
        try {
            const { idLiga, idCategoria, numeroRonda } = req.params;
            const equipos = await torneoService.obtenerEquiposDisponibles(
                idLiga, idCategoria, parseInt(numeroRonda),
            );
            res.json({ success: true, data: equipos });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    static async editarPartidoBracket(req: Request, res: Response) {
        try {
            const { idPartido } = req.params;
            const cambios = req.body;

            await torneoService.editarPartidoBracket(idPartido, cambios);

            return res.status(200).json({
                success: true,
                message: 'Partido actualizado correctamente',
            });
        } catch (error: any) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
    }
}