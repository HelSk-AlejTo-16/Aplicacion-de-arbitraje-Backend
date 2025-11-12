"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const getUsuario_controller_1 = __importDefault(require("../../../controllers/usuario/get/getUsuario.controller"));
class UsuarioRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // Obtener usuario por identificador flexible (ID, clave, correo)
        this.router.get('/usuarios/buscar/:identificador', getUsuario_controller_1.default.obtenerPorIdOClave);
        // Obtener estadísticas generales de todos los usuarios
        this.router.get('/usuarios/estadisticas', getUsuario_controller_1.default.obtenerEstadisticas);
        // Obtener estadísticas detalladas de todos los usuarios
        this.router.get('/usuarios/estadisticas/detalladas', getUsuario_controller_1.default.obtenerEstadisticasDetalladas);
    }
}
const usuarioRoutes = new UsuarioRoutes();
exports.default = usuarioRoutes.router;
