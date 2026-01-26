"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const ligas_controller_1 = require("../../controllers/ligas/ligas.controller");
const jornadas_controller_1 = require("../../controllers/ligas/jornadas/jornadas.controller");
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
        this.router.get('/:id/complementos', ligas_controller_1.LigaController.detalleComplementosLiga);
        this.router.put('/:id/equipos', ligas_controller_1.LigaController.agregarEquipos);
        this.router.get('/:id/equipos', ligas_controller_1.LigaController.obtenerEquiposInscritos);
        this.router.delete('/:id/equipos/:claveEquipo', ligas_controller_1.LigaController.eliminarEquipo);
        this.router.post('/:id/eliminar/equipos', ligas_controller_1.LigaController.eliminarEquipoArray);
        this.router.post('/:id/canchas', ligas_controller_1.LigaController.agregarCancha);
        this.router.put('/:id/canchas', ligas_controller_1.LigaController.agregarCanchas);
        this.router.get('/:id/canchas', ligas_controller_1.LigaController.obtenerCanchasLiga);
        this.router.delete('/:id/canchas/:canchaId', ligas_controller_1.LigaController.eliminarCancha);
        this.router.get('/:idLiga/jornadas', jornadas_controller_1.JornadasController.obtenerJornadasConPartidos);
        // Rutas para categorías
        this.router.put('/:id/categorias', ligas_controller_1.LigaController.agregarCategorias);
        this.router.get('/:id/categorias', ligas_controller_1.LigaController.obtenerCategoriasPermitidas);
        this.router.delete('/:id/categorias/:idCategoria', ligas_controller_1.LigaController.eliminarCategoria);
        this.router.post('/:id/categorias/eliminar', ligas_controller_1.LigaController.eliminarCategoriasArray);
    }
}
exports.default = new LigaRoutes().router;
