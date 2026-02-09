import { Request, Response } from 'express';
import { JornadaServices, IOperacionesPayload } from '../../../services/ligas/jornadas/get/jornadas.service';

const unifiedService = new JornadaServices();

class JornadasController {
    async obtenerJornadasUnificado(req: Request, res: Response): Promise<void> {
        try {
            const { idLiga } = req.params;

            if (!idLiga) {
                res.status(400).json({
                    success: false,
                    message: 'ID de liga es requerido',
                    errores: [{
                        tipo: 'ERROR_VALIDACION',
                        mensaje: 'ID de liga es requerido'
                    }]
                });
                return;
            }

            const jornadas = await unifiedService.obtenerJornadasUnificado(idLiga);

            res.status(200).json({
                success: true,
                data: jornadas,
                message: 'Jornadas obtenidas en formato unificado'
            });

        } catch (error: any) {
            console.error('Error obteniendo jornadas unificadas:', error);
            res.status(500).json({
                success: false,
                message: 'No se pudieron obtener las jornadas',
                errores: [{
                    tipo: 'ERROR_GENERAL',
                    mensaje: error.message || 'Error al obtener jornadas'
                }]
            });
        }
    }

    async procesarOperaciones(req: Request, res: Response): Promise<void> {
        try {
            const payload: IOperacionesPayload = req.body;
            const usuarioId = req.body.user?.id || req.headers['x-user-id'] || 'sistema';

            if (!payload.idLiga) {
                res.status(400).json({
                    success: false,
                    message: 'ID de liga es requerido',
                    errores: [{
                        tipo: 'ERROR_VALIDACION',
                        mensaje: 'ID de liga es requerido'
                    }]
                });
                return;
            }

            payload.usuarioId = usuarioId;

            const resultado = await unifiedService.procesarOperaciones(payload);

            res.status(200).json({
                success: resultado.success,
                operaciones: resultado.operaciones,
                errores: resultado.errores,
                message: resultado.success
                    ? 'Operaciones procesadas exitosamente'
                    : 'Algunas operaciones tuvieron errores'
            });

        } catch (error: any) {
            console.error('Error procesando operaciones:', error);
            res.status(500).json({
                success: false,
                message: 'Error al procesar las operaciones',
                errores: [{
                    tipo: 'ERROR_GENERAL',
                    mensaje: error.message || 'Error inesperado al procesar operaciones'
                }]
            });
        }
    }

    async guardarJornadasNuevas(req: Request, res: Response): Promise<void> {
        try {
            const { jornadasGeneradas, idLiga, user } = req.body;
            const usuarioId = user?.id || req.headers['x-user-id'] || 'sistema';

            if (!jornadasGeneradas || !idLiga) {
                res.status(400).json({
                    success: false,
                    message: 'Faltan datos requeridos',
                    errores: [{
                        tipo: 'ERROR_VALIDACION',
                        mensaje: 'Faltan datos requeridos: jornadasGeneradas y idLiga'
                    }]
                });
                return;
            }

            const resultado = await unifiedService.guardarJornadasNuevas(
                jornadasGeneradas,
                idLiga,
                usuarioId
            );

            if (resultado.success) {
                res.status(201).json({
                    success: true,
                    data: resultado.datos_guardados,
                    message: `Se crearon ${resultado.datos_guardados?.jornadas || 0} jornadas con ${resultado.datos_guardados?.partidos || 0} partidos`,
                    errores: resultado.errores
                });
            } else {
                res.status(400).json({
                    success: false,
                    message: 'Error al guardar algunas jornadas',
                    data: resultado.datos_guardados,
                    errores: resultado.errores
                });
            }

        } catch (error: any) {
            console.error('Error guardando jornadas nuevas:', error);
            res.status(500).json({
                success: false,
                message: 'No se pudieron guardar las jornadas',
                errores: [{
                    tipo: 'ERROR_GENERAL',
                    mensaje: error.message || 'Error al guardar jornadas'
                }]
            });
        }
    }
}

export default new JornadasController();