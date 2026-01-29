"use strict";
// routes/partidos/partido.routes.ts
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
        // Rutas de gestión de partido
        this.router.get('/:id', partidos_controller_1.PartidoController.obtenerPartido);
        this.router.get('/:id/estado', partidos_controller_1.PartidoController.obtenerEstado);
        this.router.get('/:id/puede-iniciar', partidos_controller_1.PartidoController.puedeIniciar);
        this.router.get('/:id/puede-terminar', partidos_controller_1.PartidoController.puedeFinalizar);
        this.router.post('/:id/iniciar', partidos_controller_1.PartidoController.iniciarPartido);
        this.router.post('/:id/finalizar', partidos_controller_1.PartidoController.finalizarPartido);
        // Rutas de consulta
        this.router.get('/liga/:idLiga', partidoController_1.GetPartidosController.getPartidosByIdLiga);
        this.router.get('/arbitro/:idUsuario', partidoController_1.GetPartidosController.getPartidosByIdArbitro);
        this.router.get('/jornada/:idJornada', partidoController_1.GetPartidosController.getPartidosByIdJornada);
        this.router.get('/jornada/:idJornada/categoria/:idCategoria', partidoController_1.GetPartidosController.getPartidosByIdJornadaYCategoria);
        this.router.get('/', partidoController_1.GetPartidosController.getAllPartidos);
        this.router.get('/equipo/:idEquipo', partidoController_1.GetPartidosController.getPartidosByEquipo);
    }
}
const partidoRoutes = new PartidoRoutes();
exports.default = partidoRoutes.router;
