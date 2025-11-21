"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const getEquipo_controller_1 = require("../../controllers/equipo/get/getEquipo.controller");
const crearEquipo_controller_1 = require("./../../controllers/equipo/create/crearEquipo.controller");
// routes/usuario.routes.ts
const express_1 = require("express");
class UsuarioRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        this.router.post('/equipo/registrar', crearEquipo_controller_1.crearEquipo);
        this.router.get('/equipo/', getEquipo_controller_1.obtenerTodosLosEquipos);
        this.router.get('/equipo/id/:id', getEquipo_controller_1.obtenerPorId);
        this.router.get('/equipo/clave/:clave_organizacion', getEquipo_controller_1.obtenerPorClaveOrganizacion);
        this.router.get('/equipo/nombre/:nombre', getEquipo_controller_1.obtenerPorNombre);
        this.router.get('/equipo/organizador/:id', getEquipo_controller_1.obtenerPorClaveOrganizacions);
        this.router.get('/equipo/entrenador/:id', getEquipo_controller_1.obtenerPorIdEntrenador);
    }
}
const usuarioRoutes = new UsuarioRoutes();
exports.default = usuarioRoutes.router;
