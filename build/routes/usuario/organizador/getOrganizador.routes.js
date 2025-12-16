"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const getUsuario_controller_1 = __importDefault(require("../../../controllers/usuario/get/getUsuario.controller"));
const auth_middleware_1 = require("../../../middleware/auth/auth.middleware");
class GetOrganizadorRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // Obtener todos los organizadores con filtros
        this.router.get('/:tipo', auth_middleware_1.requireOrganizador, getUsuario_controller_1.default.obtenerTodos);
        // Obtener organizador por ID
        this.router.get('/organizador/id/:id', auth_middleware_1.requireOrganizador, getUsuario_controller_1.default.obtenerPorId);
        // Obtener organizador por clave de organización
        this.router.get('/:tipo/clave/:clave', auth_middleware_1.requireOrganizador, getUsuario_controller_1.default.obtenerPorClaveOrganizacion);
        // Obtener organizador por correo
        this.router.get('/organizador/correo/:correo', auth_middleware_1.requireOrganizador, getUsuario_controller_1.default.obtenerPorCorreo);
        // Obtener organizador por CURP
        this.router.get('/organizador/curp/:curp', auth_middleware_1.requireOrganizador, getUsuario_controller_1.default.obtenerPorCURP);
        // Obtener organizador por INE
        this.router.get('/organizador/ine/:ine', auth_middleware_1.requireOrganizador, getUsuario_controller_1.default.obtenerPorINE);
        // Búsqueda avanzada de organizadores
        this.router.post('/:tipo/buscar-avanzado', auth_middleware_1.requireOrganizador, getUsuario_controller_1.default.buscarUsuariosAvanzado);
        //garay
    }
}
const getOrganizadorRoutes = new GetOrganizadorRoutes();
exports.default = getOrganizadorRoutes.router;
