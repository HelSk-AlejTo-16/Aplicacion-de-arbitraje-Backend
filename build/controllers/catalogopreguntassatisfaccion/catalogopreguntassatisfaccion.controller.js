"use strict";
/**
 * ============================================
 * CONTROLADOR: CATÁLOGO DE PREGUNTAS
 * ============================================
 * Endpoints para gestión de preguntas (Admin)
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CatalogoPreguntasController = void 0;
const catalogoPreguntas_service_1 = __importDefault(require("../../services/catalogoPreguntas/catalogoPreguntas.service"));
class CatalogoPreguntasController {
    /**
     * POST /api/satisfaccion/preguntas
     */
    static async crearPregunta(req, res) {
        try {
            const pregunta = await catalogoPreguntas_service_1.default.crearPregunta(req.body);
            res.status(201).json({
                success: true,
                message: 'Pregunta creada exitosamente',
                data: pregunta
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message || 'Error al crear la pregunta'
            });
        }
    }
    /**
     * GET /api/satisfaccion/preguntas
     */
    static async listarPreguntas(req, res) {
        try {
            const { categoria, activa, tipo_respuesta, es_obligatoria } = req.query;
            const filtros = {};
            if (categoria)
                filtros.categoria = categoria;
            if (activa !== undefined)
                filtros.activa = activa === 'true';
            if (tipo_respuesta)
                filtros.tipo_respuesta = tipo_respuesta;
            if (es_obligatoria !== undefined)
                filtros.es_obligatoria = es_obligatoria === 'true';
            const preguntas = await catalogoPreguntas_service_1.default.listarTodas(filtros);
            res.json({
                success: true,
                message: 'Preguntas obtenidas',
                data: preguntas,
                total: preguntas.length
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener preguntas'
            });
        }
    }
    /**
     * GET /api/satisfaccion/preguntas/activas
     */
    static async obtenerActivas(req, res) {
        try {
            const { categoria } = req.query;
            const preguntas = await catalogoPreguntas_service_1.default.obtenerPreguntasActivas(categoria);
            res.json({
                success: true,
                message: 'Preguntas activas obtenidas',
                data: preguntas,
                total: preguntas.length
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener preguntas activas'
            });
        }
    }
    /**
     * GET /api/satisfaccion/preguntas/formulario
     */
    static async obtenerFormularioCompleto(req, res) {
        try {
            const formulario = await catalogoPreguntas_service_1.default.obtenerFormularioCompleto();
            res.json({
                success: true,
                message: 'Formulario obtenido',
                data: formulario
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener formulario'
            });
        }
    }
    /**
     * GET /api/satisfaccion/preguntas/:codigo
     */
    static async obtenerPorCodigo(req, res) {
        try {
            const { codigo } = req.params;
            const pregunta = await catalogoPreguntas_service_1.default.obtenerPorCodigo(codigo);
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener pregunta'
            });
        }
    }
    /**
     * PUT /api/satisfaccion/preguntas/:codigo
     */
    static async actualizarPregunta(req, res) {
        try {
            const { codigo } = req.params;
            const pregunta = await catalogoPreguntas_service_1.default.actualizarPregunta(codigo, req.body);
            res.json({
                success: true,
                message: 'Pregunta actualizada exitosamente',
                data: pregunta
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message || 'Error al actualizar pregunta'
            });
        }
    }
    /**
     * PATCH /api/satisfaccion/preguntas/:codigo/desactivar
     */
    static async desactivarPregunta(req, res) {
        try {
            const { codigo } = req.params;
            const pregunta = await catalogoPreguntas_service_1.default.desactivarPregunta(codigo);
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al desactivar pregunta'
            });
        }
    }
    /**
     * PATCH /api/satisfaccion/preguntas/:codigo/activar
     */
    static async activarPregunta(req, res) {
        try {
            const { codigo } = req.params;
            const pregunta = await catalogoPreguntas_service_1.default.activarPregunta(codigo);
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al activar pregunta'
            });
        }
    }
    /**
     * PUT /api/satisfaccion/preguntas/reordenar
     */
    static async reordenarPreguntas(req, res) {
        try {
            const { categoria, codigos_ordenados } = req.body;
            if (!categoria || !Array.isArray(codigos_ordenados)) {
                res.status(400).json({
                    success: false,
                    message: 'Se requiere categoria y codigos_ordenados (array)'
                });
                return;
            }
            await catalogoPreguntas_service_1.default.reordenarPreguntas(categoria, codigos_ordenados);
            res.json({
                success: true,
                message: 'Preguntas reordenadas exitosamente'
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al reordenar preguntas'
            });
        }
    }
    /**
     * GET /api/satisfaccion/preguntas/estadisticas
     */
    static async obtenerEstadisticas(req, res) {
        try {
            const estadisticas = await catalogoPreguntas_service_1.default.obtenerEstadisticas();
            res.json({
                success: true,
                message: 'Estadísticas del catálogo',
                data: estadisticas
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener estadísticas'
            });
        }
    }
    /**
     * POST /api/satisfaccion/preguntas/seed
     */
    static async seedPreguntas(req, res) {
        try {
            const resultado = await catalogoPreguntas_service_1.default.seedPreguntasIniciales();
            res.status(201).json({
                success: true,
                message: `Seed completado: ${resultado.creadas} creadas, ${resultado.existentes} ya existían`,
                data: resultado
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al ejecutar seed'
            });
        }
    }
}
exports.CatalogoPreguntasController = CatalogoPreguntasController;
exports.default = CatalogoPreguntasController;
