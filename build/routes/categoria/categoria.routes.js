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
        //Obtener todas las categorias.
        this.router.get('/categorias', getCategoria_controller_1.obtenerTodasCategorias);
        //Ver categorias por clave.
        this.router.get('/categorias/:codigo', getCategoria_controller_1.obtenerPorCodigo);
    }
}
const categoriaRoutes = new CategoriaRoutes();
exports.default = categoriaRoutes.router;
