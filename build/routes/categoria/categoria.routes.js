"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const getCategoria_controller_1 = require("../../controllers/categoria/get/getCategoria.controller");
//routes/equipo.routes.ts
const express_1 = require("express");
class CategoriaRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // GET /api/categorias/activas
        this.router.get('/activas', getCategoria_controller_1.obtenerTodasCategorias);
        // GET /api/categorias/sugerir?edad=10&genero=masculino
        this.router.get('/sugerir', getCategoria_controller_1.sugerirCategoria);
        // GET /api/categorias/:id
        this.router.get('/:id', getCategoria_controller_1.obtenerPorId);
        // POST /api/categorias/validar
        this.router.post('/validar', getCategoria_controller_1.validarParticipanteCategoria);
    }
}
const categoriaRoutes = new CategoriaRoutes();
exports.default = categoriaRoutes.router;
