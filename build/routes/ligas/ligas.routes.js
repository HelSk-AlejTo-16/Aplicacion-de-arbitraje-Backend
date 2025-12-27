"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const ligas_controller_1 = require("../../controllers/ligas/ligas.controller");
class LigaRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        this.router.post('/registrar', ligas_controller_1.LigaController.crearLiga);
        this.router.get('/organizador/:clave', ligas_controller_1.LigaController.listarPorOrganizador);
        this.router.get('/:id', ligas_controller_1.LigaController.detalleLiga);
        this.router.get('/', ligas_controller_1.LigaController.listarTodas);
    }
}
exports.default = new LigaRoutes().router;
