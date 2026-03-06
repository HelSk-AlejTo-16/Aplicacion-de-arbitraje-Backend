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
        // Agregar en config() después de las rutas existentes
        // ── TORNEO ──────────────────────────────────────────────────
        // Crear brackets vacíos para todas las categorías de la liga
        this.router.post('/:idLiga/torneo/brackets-vacios', this.calendarController.crearBracketsVacios.bind(this.calendarController));
        // Obtener bracket de una categoría
        this.router.get('/:idLiga/torneo/:idCategoria/bracket', this.calendarController.getBracketTorneo.bind(this.calendarController));
        // Asignar equipos a un partido del bracket
        this.router.patch('/:idLiga/torneo/partido/:idPartido/equipos', this.calendarController.asignarEquiposPartido.bind(this.calendarController));
        // Asignar árbitro/cancha/fecha a un partido
        this.router.patch('/:idLiga/torneo/partido/:idPartido/recursos', this.calendarController.asignarRecursosPartido.bind(this.calendarController));
        // Equipos disponibles para asignar en una ronda
        this.router.get('/:idLiga/torneo/:idCategoria/disponibles/:numeroRonda', this.calendarController.getEquiposDisponibles.bind(this.calendarController));
        // PUT /api/ligas/:idLiga/torneo/:idCategoria/partido/:idPartido
        this.router.put('/:idLiga/torneo/:idCategoria/partido/:idPartido', calendar_controller_1.CalendarController.editarPartidoBracket);
    }
}
exports.default = new CalendarRoutes().router;
