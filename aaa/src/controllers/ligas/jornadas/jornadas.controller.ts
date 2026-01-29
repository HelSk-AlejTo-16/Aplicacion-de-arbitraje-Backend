import { Request, Response } from 'express';
import { JornadaServices, IOperacionesPayload } from '../../../services/ligas/jornadas/get/jornadas.service';

const unifiedService = new JornadaServices();

class JornadasController {
    /**
     * Obtener jornadas en formato unificado
     */
    async obtenerJornadasUnificado(req: Request, res: Response): Promise<void> {
        try {
            const { idLiga } = req.params;

            if (!idLiga) {
                res.status(400).json({
                    success: false,
                    error: 'ID de liga es requerido'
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
                error: error.message || 'Error al obtener jornadas'
            });
        }
    }

    /**
     * Procesar operaciones múltiples
     */
    async procesarOperaciones(req: Request, res: Response): Promise<void> {
        try {
            const payload: IOperacionesPayload = req.body;
            const usuarioId = req.body.user?.id || req.headers['x-user-id'] || 'sistema';

            // Validar datos requeridos
            if (!payload.idLiga) {
                res.status(400).json({
                    success: false,
                    error: 'ID de liga es requerido'
                });
                return;
            }

            // Asegurar que el usuarioId esté en el payload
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
                error: error.message || 'Error al procesar operaciones'
            });
        }
    }

    /**
     * Guardar jornadas nuevas (método existente para compatibilidad)
     */
    async guardarJornadasNuevas(req: Request, res: Response): Promise<void> {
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
                    error: 'Error al guardar algunas jornadas',
                    data: resultado.datos_guardados,
                    errores: resultado.errores
                });
            }

        } catch (error: any) {
            console.error('Error guardando jornadas nuevas:', error);
            res.status(500).json({
                success: false,
                error: error.message || 'Error al guardar jornadas'
            });
        }
    }
}

export default new JornadasController();