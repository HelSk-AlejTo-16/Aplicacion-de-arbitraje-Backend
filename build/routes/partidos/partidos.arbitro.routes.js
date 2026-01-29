"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const partidos_controller_1 = require("../../controllers/partidos/partidos.controller");
const partidoController_1 = require("../../controllers/ligas/partidoController");
class PartidoRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        this.router.get('/:id', partidos_controller_1.PartidoController.obtenerPartido);
        this.router.get('/:id/estado', partidos_controller_1.PartidoController.obtenerEstado);
        this.router.get('/:id/puede-iniciar', partidos_controller_1.PartidoController.puedeIniciar);
        this.router.get('/:id/puede-terminar', partidos_controller_1.PartidoController.puedeFinalizar);
        this.router.post('/:id/iniciar', partidos_controller_1.PartidoController.iniciarPartido);
        this.router.post('/:id/finalizar', partidos_controller_1.PartidoController.finalizarPartido);
        this.router.get('/liga/:idLiga', partidoController_1.GetPartidosController.getPartidosByIdLiga);
        // GET: Obtener partidos por ID de árbitro
        this.router.get('/arbitro/:idUsuario', partidoController_1.GetPartidosController.getPartidosByIdArbitro);
        // GET: Obtener partidos por ID de jornada
        this.router.get('/jornada/:idJornada', partidoController_1.GetPartidosController.getPartidosByIdJornada);
        // GET: Obtener partidos por ID de jornada y categoría
        this.router.get('/jornada/:idJornada/categoria/:idCategoria', partidoController_1.GetPartidosController.getPartidosByIdJornadaYCategoria);
        // ========== RUTAS CON FILTROS Y PAGINACIÓN ==========
        // GET: Obtener todos los partidos con filtros opcionales
        // Ejemplos de uso:
        //   - /partidos?liga=123
        //   - /partidos?jornada=456
        //   - /partidos?jornada=456&categoria=789
        //   - /partidos?arbitro=user123
        //   - /partidos?liga=123&limite=10&pagina=1
        //   - /partidos?liga=123&estado=pendiente
        this.router.get('/', partidoController_1.GetPartidosController.getAllPartidos);
        // ========== RUTAS PARA FUTURA IMPLEMENTACIÓN ==========
        // GET: Obtener partidos por equipo (EN DESARROLLO)
        this.router.get('/equipo/:idEquipo', partidoController_1.GetPartidosController.getPartidosByEquipo);
    }
}
const partidoRoutes = new PartidoRoutes();
exports.default = partidoRoutes.router;
