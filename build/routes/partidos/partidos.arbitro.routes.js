"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const partidos_controller_1 = require("../../controllers/partidos/partidos.controller");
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
    }
}
const partidoRoutes = new PartidoRoutes();
exports.default = partidoRoutes.router;
