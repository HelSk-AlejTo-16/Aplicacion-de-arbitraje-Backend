"use strict";
/**
 * ============================================
 * RUTAS: FORMULARIOS DE SATISFACCIÓN
 * ============================================
 * Rutas para el módulo de bienestar psicológico
 * de árbitros post-partido
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const catalogopreguntassatisfaccion_controller_1 = require("../../controllers/catalogopreguntassatisfaccion/catalogopreguntassatisfaccion.controller");
const formulariosatisfaccion_controller_1 = require("../../controllers/formulariosatisfaccion/formulariosatisfaccion.controller");
// import { verificarTokenMiddleware } from '../../middleware/auth/auth.middleware';
class SatisfaccionRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // ============================================
        // RUTAS DE CATÁLOGO DE PREGUNTAS (Admin)
        // ============================================
        // Seed de preguntas iniciales
        this.router.post('/preguntas/seed', catalogopreguntassatisfaccion_controller_1.CatalogoPreguntasController.seedPreguntas);
        // Obtener formulario completo (para el frontend del árbitro)
        this.router.get('/preguntas/formulario', catalogopreguntassatisfaccion_controller_1.CatalogoPreguntasController.obtenerFormularioCompleto);
        // Obtener solo preguntas activas
        this.router.get('/preguntas/activas', catalogopreguntassatisfaccion_controller_1.CatalogoPreguntasController.obtenerActivas);
        // Estadísticas del catálogo
        this.router.get('/preguntas/estadisticas', catalogopreguntassatisfaccion_controller_1.CatalogoPreguntasController.obtenerEstadisticas);
        // Reordenar preguntas
        this.router.put('/preguntas/reordenar', catalogopreguntassatisfaccion_controller_1.CatalogoPreguntasController.reordenarPreguntas);
        // CRUD de preguntasa
        this.router.post('/preguntas', catalogopreguntassatisfaccion_controller_1.CatalogoPreguntasController.crearPregunta);
        this.router.get('/preguntas', catalogopreguntassatisfaccion_controller_1.CatalogoPreguntasController.listarPreguntas);
        this.router.get('/preguntas/:codigo', catalogopreguntassatisfaccion_controller_1.CatalogoPreguntasController.obtenerPorCodigo);
        this.router.put('/preguntas/:codigo', catalogopreguntassatisfaccion_controller_1.CatalogoPreguntasController.actualizarPregunta);
        this.router.patch('/preguntas/:codigo/desactivar', catalogopreguntassatisfaccion_controller_1.CatalogoPreguntasController.desactivarPregunta);
        this.router.patch('/preguntas/:codigo/activar', catalogopreguntassatisfaccion_controller_1.CatalogoPreguntasController.activarPregunta);
        // ============================================
        // RUTAS DE FORMULARIOS (Árbitros)
        // ============================================
        // Formularios pendientes del árbitro
        this.router.get('/formularios/pendientes/:idArbitro', formulariosatisfaccion_controller_1.FormularioSatisfaccionController.obtenerPendientes);
        // Historial del árbitro
        this.router.get('/formularios/historial/:idArbitro', formulariosatisfaccion_controller_1.FormularioSatisfaccionController.obtenerHistorial);
        // Tendencias del árbitro
        this.router.get('/formularios/tendencias/:idArbitro', formulariosatisfaccion_controller_1.FormularioSatisfaccionController.obtenerTendencias);
        // Obtener formulario para responder
        this.router.get('/formularios/:id', formulariosatisfaccion_controller_1.FormularioSatisfaccionController.obtenerParaResponder);
        // Guardar respuestas
        this.router.post('/formularios/:id/respuestas', formulariosatisfaccion_controller_1.FormularioSatisfaccionController.guardarRespuestas);
        // ============================================
        // RUTAS ADMINISTRATIVAS
        // ============================================
        // Crear formularios para un partido (se llama al finalizar partido)
        this.router.post('/formularios/partido/:idPartido', formulariosatisfaccion_controller_1.FormularioSatisfaccionController.crearFormulariosPartido);
        // Formularios que requieren seguimiento (psicólogo/admin)
        this.router.get('/formularios/seguimiento', formulariosatisfaccion_controller_1.FormularioSatisfaccionController.obtenerRequierenSeguimiento);
        // Marcar seguimiento realizado
        this.router.patch('/formularios/:id/seguimiento', formulariosatisfaccion_controller_1.FormularioSatisfaccionController.marcarSeguimiento);
        // Estadísticas generales
        this.router.get('/estadisticas', formulariosatisfaccion_controller_1.FormularioSatisfaccionController.obtenerEstadisticas);
    }
}
exports.default = new SatisfaccionRoutes().router;
