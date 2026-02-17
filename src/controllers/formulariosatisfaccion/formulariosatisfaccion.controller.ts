
/**
 * ============================================
 * CONTROLADOR: FORMULARIOS DE SATISFACCIÓN
 * ============================================
 * Endpoints para gestión de formularios post-partido
 */

import { Request, Response } from 'express';
import formularioSatisfaccionService from '../../services/Formulariosatisfaccion/Formulariosatisfaccion.service'

export class FormularioSatisfaccionController {

    // ============================================
    // ENDPOINTS PARA ÁRBITROS
    // ============================================

    /**
     * GET /api/satisfaccion/formularios/pendientes/:idArbitro
     */
    static async obtenerPendientes(req: Request, res: Response): Promise<void> {
        try {
            const { idArbitro } = req.params;

            const formularios = await formularioSatisfaccionService.obtenerPendientesArbitro(idArbitro);

            res.json({
                success: true,
                message: 'Formularios pendientes obtenidos',
                data: formularios,
                total: formularios.length
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener formularios pendientes'
            });
        }
    }

    /**
     * GET /api/satisfaccion/formularios/:id
     */
    static async obtenerParaResponder(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;

            const resultado = await formularioSatisfaccionService.obtenerFormularioParaResponder(id);

            res.json({
                success: true,
                message: 'Formulario obtenido',
                data: resultado
            });
        } catch (error: any) {
            const statusCode = error.message.includes('expirado') ? 410 : 
                               error.message.includes('no encontrado') ? 404 : 500;

            res.status(statusCode).json({
                success: false,
                message: error.message || 'Error al obtener formulario'
            });
        }
    }

    /**
     * POST /api/satisfaccion/formularios/:id/respuestas
     */
    static async guardarRespuestas(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const { respuestas, dispositivo } = req.body;

            if (!Array.isArray(respuestas) || respuestas.length === 0) {
                res.status(400).json({
                    success: false,
                    message: 'Se requiere un array de respuestas'
                });
                return;
            }

            const resultado = await formularioSatisfaccionService.guardarRespuestas({
                id_formulario: id,
                respuestas,
                dispositivo
            });

            res.json({
                success: true,
                message: resultado.completado 
                    ? '¡Formulario completado! Gracias por tu feedback' 
                    : 'Respuestas guardadas',
                data: {
                    formulario: resultado.formulario,
                    completado: resultado.completado,
                    alertas_generadas: resultado.alertas.length
                }
            });
        } catch (error: any) {
            const statusCode = error.message.includes('expirado') ? 410 :
                               error.message.includes('completado') ? 409 :
                               error.message.includes('no encontrado') ? 404 : 500;

            res.status(statusCode).json({
                success: false,
                message: error.message || 'Error al guardar respuestas'
            });
        }
    }

    /**
     * GET /api/satisfaccion/formularios/historial/:idArbitro
     */
    static async obtenerHistorial(req: Request, res: Response): Promise<void> {
        try {
            const { idArbitro } = req.params;
            const { pagina = 1, limite = 10 } = req.query;

            const resultado = await formularioSatisfaccionService.obtenerHistorialArbitro(
                idArbitro,
                { pagina: Number(pagina), limite: Number(limite) }
            );

            res.json({
                success: true,
                message: 'Historial obtenido',
                data: resultado.formularios,
                paginacion: {
                    total: resultado.total,
                    pagina: resultado.pagina,
                    total_paginas: resultado.total_paginas
                }
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener historial'
            });
        }
    }

    /**
     * GET /api/satisfaccion/formularios/tendencias/:idArbitro
     */
    static async obtenerTendencias(req: Request, res: Response): Promise<void> {
        try {
            const { idArbitro } = req.params;
            const { ultimos = 10 } = req.query;

            const tendencias = await formularioSatisfaccionService.obtenerTendenciasArbitro(
                idArbitro,
                Number(ultimos)
            );

            res.json({
                success: true,
                message: 'Tendencias obtenidas',
                data: tendencias
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener tendencias'
            });
        }
    }

    // ============================================
    // ENDPOINTS ADMINISTRATIVOS
    // ============================================

    /**
     * POST /api/satisfaccion/formularios/partido/:idPartido
     */
    static async crearFormulariosPartido(req: Request, res: Response): Promise<void> {
        try {
            const { idPartido } = req.params;

            const resultado = await formularioSatisfaccionService.crearFormulariosPartido(idPartido);

            res.status(201).json({
                success: true,
                message: `${resultado.creados} formulario(s) creado(s)`,
                data: resultado
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message || 'Error al crear formularios'
            });
        }
    }

    /**
     * GET /api/satisfaccion/formularios/seguimiento
     */
    static async obtenerRequierenSeguimiento(req: Request, res: Response): Promise<void> {
        try {
            const { 
                id_liga, 
                fecha_desde, 
                fecha_hasta,
                pagina = 1,
                limite = 20
            } = req.query;

            const filtros: any = {};
            if (id_liga) filtros.id_liga = id_liga as string;
            if (fecha_desde) filtros.fecha_desde = new Date(fecha_desde as string);
            if (fecha_hasta) filtros.fecha_hasta = new Date(fecha_hasta as string);

            const resultado = await formularioSatisfaccionService.obtenerRequierenSeguimiento(
                filtros,
                { pagina: Number(pagina), limite: Number(limite) }
            );

            res.json({
                success: true,
                message: 'Formularios que requieren seguimiento',
                data: resultado.formularios,
                total: resultado.total,
                alertas_criticas: resultado.alertas_criticas
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener formularios'
            });
        }
    }

    /**
     * PATCH /api/satisfaccion/formularios/:id/seguimiento
     */
    static async marcarSeguimiento(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const { notas } = req.body;

            if (!notas) {
                res.status(400).json({
                    success: false,
                    message: 'Se requieren notas del seguimiento'
                });
                return;
            }

            const formulario = await formularioSatisfaccionService.marcarSeguimientoRealizado(id, notas);

            if (!formulario) {
                res.status(404).json({
                    success: false,
                    message: 'Formulario no encontrado'
                });
                return;
            }

            res.json({
                success: true,
                message: 'Seguimiento registrado exitosamente',
                data: formulario
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al registrar seguimiento'
            });
        }
    }

    /**
     * GET /api/satisfaccion/estadisticas
     */
    static async obtenerEstadisticas(req: Request, res: Response): Promise<void> {
        try {
            const { id_liga, fecha_desde, fecha_hasta } = req.query;

            const filtros: any = {};
            if (id_liga) filtros.id_liga = id_liga as string;
            if (fecha_desde) filtros.fecha_desde = new Date(fecha_desde as string);
            if (fecha_hasta) filtros.fecha_hasta = new Date(fecha_hasta as string);

            const estadisticas = await formularioSatisfaccionService.obtenerEstadisticas(filtros);

            res.json({
                success: true,
                message: 'Estadísticas obtenidas',
                data: estadisticas
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener estadísticas'
            });
        }
    }
}

export default FormularioSatisfaccionController;
