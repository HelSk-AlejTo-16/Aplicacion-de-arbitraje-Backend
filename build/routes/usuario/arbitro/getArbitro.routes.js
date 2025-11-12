"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const getUsuario_controller_1 = __importDefault(require("../../../controllers/usuario/get/getUsuario.controller"));
class GetArbitroRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // Obtener todos los árbitros con filtros
        this.router.get('/:tipo', getUsuario_controller_1.default.obtenerTodos);
        // Obtener árbitro por ID
        this.router.get('/arbitros/id/:id', getUsuario_controller_1.default.obtenerPorId);
        // Obtener árbitro por clave de organización
        this.router.get('/:tipo/clave/:clave', getUsuario_controller_1.default.obtenerTodosPorClaveOrganizacion);
        // Obtener árbitro por correo
        this.router.get('/arbitros/correo/:correo', getUsuario_controller_1.default.obtenerPorCorreo);
        // Obtener árbitro por CURP
        this.router.get('/arbitros/curp/:curp', getUsuario_controller_1.default.obtenerPorCURP);
        // Búsqueda avanzada de árbitros
        this.router.post('/:tipo/buscar-avanzado', getUsuario_controller_1.default.buscarUsuariosAvanzado);
    }
}
const getArbitroRoutes = new GetArbitroRoutes();
exports.default = getArbitroRoutes.router;
