"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const calendar_controller_1 = require("../../controllers/ligas/jornadas/calendar.controller");
class CalendarRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.calendarController = new calendar_controller_1.CalendarController();
        this.config();
    }
    config() {
        // Validar configuración para generación de jornadas
        this.router.post('/validar-configuracion', this.calendarController.validarConfiguracion.bind(this.calendarController));
        // Generar previsualización de jornadas (sin guardar)
        this.router.post('/generar-preview', this.calendarController.generarJornadasPreview.bind(this.calendarController));
        // Guardar jornadas generadas en la base de datos
        this.router.post('/guardar', this.calendarController.guardarJornadas.bind(this.calendarController));
        // Generar y guardar jornadas en un solo paso
        this.router.post('/generar-guardar', this.calendarController.generarYGuardarJornadas.bind(this.calendarController));
        // Obtener configuración por defecto para una liga
        this.router.get('/config-default/:idLiga', this.calendarController.obtenerConfiguracionDefault.bind(this.calendarController));
        // Cancelar jornadas programadas
        this.router.post('/cancelar', this.calendarController.cancelarJornadas.bind(this.calendarController));
    }
}
exports.default = new CalendarRoutes().router;
