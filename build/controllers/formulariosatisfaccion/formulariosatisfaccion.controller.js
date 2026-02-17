"use strict";
/**
 * ============================================
 * CONTROLADOR: FORMULARIOS DE SATISFACCIÓN
 * ============================================
 * Endpoints para gestión de formularios post-partido
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormularioSatisfaccionController = void 0;
const Formulariosatisfaccion_service_1 = __importDefault(require("../../services/Formulariosatisfaccion/Formulariosatisfaccion.service"));
class FormularioSatisfaccionController {
    // ============================================
    // ENDPOINTS PARA ÁRBITROS
    // ============================================
    /**
     * GET /api/satisfaccion/formularios/pendientes/:idArbitro
     */
    static async obtenerPendientes(req, res) {
        try {
            const { idArbitro } = req.params;
            const formularios = await Formulariosatisfaccion_service_1.default.obtenerPendientesArbitro(idArbitro);
            res.json({
                success: true,
                message: 'Formularios pendientes obtenidos',
                data: formularios,
                total: formularios.length
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener formularios pendientes'
            });
        }
    }
    /**
     * GET /api/satisfaccion/formularios/:id
     */
    static async obtenerParaResponder(req, res) {
        try {
            const { id } = req.params;
            const resultado = await Formulariosatisfaccion_service_1.default.obtenerFormularioParaResponder(id);
            res.json({
                success: true,
                message: 'Formulario obtenido',
                data: resultado
            });
        }
        catch (error) {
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
    static async guardarRespuestas(req, res) {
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
            const resultado = await Formulariosatisfaccion_service_1.default.guardarRespuestas({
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
        }
        catch (error) {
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
    static async obtenerHistorial(req, res) {
        try {
            const { idArbitro } = req.params;
            const { pagina = 1, limite = 10 } = req.query;
            const resultado = await Formulariosatisfaccion_service_1.default.obtenerHistorialArbitro(idArbitro, { pagina: Number(pagina), limite: Number(limite) });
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener historial'
            });
        }
    }
    /**
     * GET /api/satisfaccion/formularios/tendencias/:idArbitro
     */
    static async obtenerTendencias(req, res) {
        try {
            const { idArbitro } = req.params;
            const { ultimos = 10 } = req.query;
            const tendencias = await Formulariosatisfaccion_service_1.default.obtenerTendenciasArbitro(idArbitro, Number(ultimos));
            res.json({
                success: true,
                message: 'Tendencias obtenidas',
                data: tendencias
            });
        }
        catch (error) {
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
    static async crearFormulariosPartido(req, res) {
        try {
            const { idPartido } = req.params;
            const resultado = await Formulariosatisfaccion_service_1.default.crearFormulariosPartido(idPartido);
            res.status(201).json({
                success: true,
                message: `${resultado.creados} formulario(s) creado(s)`,
                data: resultado
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message || 'Error al crear formularios'
            });
        }
    }
    /**
     * GET /api/satisfaccion/formularios/seguimiento
     */
    static async obtenerRequierenSeguimiento(req, res) {
        try {
            const { id_liga, fecha_desde, fecha_hasta, pagina = 1, limite = 20 } = req.query;
            const filtros = {};
            if (id_liga)
                filtros.id_liga = id_liga;
            if (fecha_desde)
                filtros.fecha_desde = new Date(fecha_desde);
            if (fecha_hasta)
                filtros.fecha_hasta = new Date(fecha_hasta);
            const resultado = await Formulariosatisfaccion_service_1.default.obtenerRequierenSeguimiento(filtros, { pagina: Number(pagina), limite: Number(limite) });
            res.json({
                success: true,
                message: 'Formularios que requieren seguimiento',
                data: resultado.formularios,
                total: resultado.total,
                alertas_criticas: resultado.alertas_criticas
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener formularios'
            });
        }
    }
    /**
     * PATCH /api/satisfaccion/formularios/:id/seguimiento
     */
    static async marcarSeguimiento(req, res) {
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
            const formulario = await Formulariosatisfaccion_service_1.default.marcarSeguimientoRealizado(id, notas);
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al registrar seguimiento'
            });
        }
    }
    /**
     * GET /api/satisfaccion/estadisticas
     */
    static async obtenerEstadisticas(req, res) {
        try {
            const { id_liga, fecha_desde, fecha_hasta } = req.query;
            const filtros = {};
            if (id_liga)
                filtros.id_liga = id_liga;
            if (fecha_desde)
                filtros.fecha_desde = new Date(fecha_desde);
            if (fecha_hasta)
                filtros.fecha_hasta = new Date(fecha_hasta);
            const estadisticas = await Formulariosatisfaccion_service_1.default.obtenerEstadisticas(filtros);
            res.json({
                success: true,
                message: 'Estadísticas obtenidas',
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
}
exports.FormularioSatisfaccionController = FormularioSatisfaccionController;
exports.default = FormularioSatisfaccionController;
