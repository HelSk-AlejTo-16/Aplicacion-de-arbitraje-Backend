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
        this.router.get('/:id/debug', ligas_controller_1.LigaController.debugLiga);
        this.router.put('/:id/equipos', ligas_controller_1.LigaController.agregarEquipos);
        this.router.get('/:id/equipos', ligas_controller_1.LigaController.obtenerEquiposInscritos);
        this.router.delete('/:id/equipos/:claveEquipo', ligas_controller_1.LigaController.eliminarEquipo);
        this.router.post('/:id/eliminar/equipos', ligas_controller_1.LigaController.eliminarEquipoArray);
    }
}
exports.default = new LigaRoutes().router;
