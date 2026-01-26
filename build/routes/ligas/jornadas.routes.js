"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const jornadas_controller_1 = require("../../controllers/ligas/jornadas/jornadas.controller");
class JornadasRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        this.router.get('/:idLiga/jornadas', jornadas_controller_1.JornadasController.obtenerJornadasConPartidos);
    }
}
exports.default = new JornadasRoutes().router;
