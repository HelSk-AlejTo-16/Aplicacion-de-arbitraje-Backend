
/**
 * ============================================
 * CONTROLADOR: CATÁLOGO DE PREGUNTAS
 * ============================================
 * Endpoints para gestión de preguntas (Admin)
 */

import { Request, Response } from 'express';
import catalogoPreguntasService from '../../services/catalogoPreguntas/catalogoPreguntas.service';

export class CatalogoPreguntasController {

    /**
     * POST /api/satisfaccion/preguntas
     */
    static async crearPregunta(req: Request, res: Response): Promise<void> {
        try {
            const pregunta = await catalogoPreguntasService.crearPregunta(req.body);

            res.status(201).json({
                success: true,
                message: 'Pregunta creada exitosamente',
                data: pregunta
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message || 'Error al crear la pregunta'
            });
        }
    }

    /**
     * GET /api/satisfaccion/preguntas
     */
    static async listarPreguntas(req: Request, res: Response): Promise<void> {
        try {
            const { categoria, activa, tipo_respuesta, es_obligatoria } = req.query;

            const filtros: any = {};
            if (categoria) filtros.categoria = categoria;
            if (activa !== undefined) filtros.activa = activa === 'true';
            if (tipo_respuesta) filtros.tipo_respuesta = tipo_respuesta;
            if (es_obligatoria !== undefined) filtros.es_obligatoria = es_obligatoria === 'true';

            const preguntas = await catalogoPreguntasService.listarTodas(filtros);

            res.json({
                success: true,
                message: 'Preguntas obtenidas',
                data: preguntas,
                total: preguntas.length
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener preguntas'
            });
        }
    }

    /**
     * GET /api/satisfaccion/preguntas/activas
     */
    static async obtenerActivas(req: Request, res: Response): Promise<void> {
        try {
            const { categoria } = req.query;

            const preguntas = await catalogoPreguntasService.obtenerPreguntasActivas(
                categoria as string | undefined
            );

            res.json({
                success: true,
                message: 'Preguntas activas obtenidas',
                data: preguntas,
                total: preguntas.length
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener preguntas activas'
            });
        }
    }

    /**
     * GET /api/satisfaccion/preguntas/formulario
     */
    static async obtenerFormularioCompleto(req: Request, res: Response): Promise<void> {
        try {
            const formulario = await catalogoPreguntasService.obtenerFormularioCompleto();

            res.json({
                success: true,
                message: 'Formulario obtenido',
                data: formulario
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener formulario'
            });
        }
    }

    /**
     * GET /api/satisfaccion/preguntas/:codigo
     */
    static async obtenerPorCodigo(req: Request, res: Response): Promise<void> {
        try {
            const { codigo } = req.params;

            const pregunta = await catalogoPreguntasService.obtenerPorCodigo(codigo);

            if (!pregunta) {
                res.status(404).json({
                    success: false,
                    message: `Pregunta con código ${codigo} no encontrada`
                });
                return;
            }

            res.json({
                success: true,
                message: 'Pregunta encontrada',
                data: pregunta
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener pregunta'
            });
        }
    }

    /**
     * PUT /api/satisfaccion/preguntas/:codigo
     */
    static async actualizarPregunta(req: Request, res: Response): Promise<void> {
        try {
            const { codigo } = req.params;

            const pregunta = await catalogoPreguntasService.actualizarPregunta(codigo, req.body);

            res.json({
                success: true,
                message: 'Pregunta actualizada exitosamente',
                data: pregunta
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message || 'Error al actualizar pregunta'
            });
        }
    }

    /**
     * PATCH /api/satisfaccion/preguntas/:codigo/desactivar
     */
    static async desactivarPregunta(req: Request, res: Response): Promise<void> {
        try {
            const { codigo } = req.params;

            const pregunta = await catalogoPreguntasService.desactivarPregunta(codigo);

            if (!pregunta) {
                res.status(404).json({
                    success: false,
                    message: `Pregunta con código ${codigo} no encontrada`
                });
                return;
            }

            res.json({
                success: true,
                message: 'Pregunta desactivada exitosamente',
                data: pregunta
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al desactivar pregunta'
            });
        }
    }

    /**
     * PATCH /api/satisfaccion/preguntas/:codigo/activar
     */
    static async activarPregunta(req: Request, res: Response): Promise<void> {
        try {
            const { codigo } = req.params;

            const pregunta = await catalogoPreguntasService.activarPregunta(codigo);

            if (!pregunta) {
                res.status(404).json({
                    success: false,
                    message: `Pregunta con código ${codigo} no encontrada`
                });
                return;
            }

            res.json({
                success: true,
                message: 'Pregunta activada exitosamente',
                data: pregunta
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al activar pregunta'
            });
        }
    }

    /**
     * PUT /api/satisfaccion/preguntas/reordenar
     */
    static async reordenarPreguntas(req: Request, res: Response): Promise<void> {
        try {
            const { categoria, codigos_ordenados } = req.body;

            if (!categoria || !Array.isArray(codigos_ordenados)) {
                res.status(400).json({
                    success: false,
                    message: 'Se requiere categoria y codigos_ordenados (array)'
                });
                return;
            }

            await catalogoPreguntasService.reordenarPreguntas(categoria, codigos_ordenados);

            res.json({
                success: true,
                message: 'Preguntas reordenadas exitosamente'
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al reordenar preguntas'
            });
        }
    }

    /**
     * GET /api/satisfaccion/preguntas/estadisticas
     */
    static async obtenerEstadisticas(req: Request, res: Response): Promise<void> {
        try {
            const estadisticas = await catalogoPreguntasService.obtenerEstadisticas();

            res.json({
                success: true,
                message: 'Estadísticas del catálogo',
                data: estadisticas
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener estadísticas'
            });
        }
    }

    /**
     * POST /api/satisfaccion/preguntas/seed
     */
    static async seedPreguntas(req: Request, res: Response): Promise<void> {
        try {
            const resultado = await catalogoPreguntasService.seedPreguntasIniciales();

            res.status(201).json({
                success: true,
                message: `Seed completado: ${resultado.creadas} creadas, ${resultado.existentes} ya existían`,
                data: resultado
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al ejecutar seed'
            });
        }
    }
}

export default CatalogoPreguntasController;
