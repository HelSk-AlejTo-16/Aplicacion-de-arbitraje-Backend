"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const actualizarEntrenador_controller_1 = require("../../../controllers/usuario/entrenador/actualizarEntrenador.controller");
const auth_middleware_1 = require("../../../middleware/auth/auth.middleware");
const createUsuario_controller_1 = require("../../../controllers/usuario/create/createUsuario.controller");
const obtenerEntrenador_controller_1 = require("../../../controllers/usuario/entrenador/obtenerEntrenador.controller");
class EntrenadorRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // Actualizar arbitro existente (por ID)
        this.router.put('/entrenadores/:id', auth_middleware_1.requireOrganizador, actualizarEntrenador_controller_1.actualizarEntrenador);
        //Rutas Get
        this.router.get('/entrenadores', auth_middleware_1.requirePropiaCuentaOAdmin, obtenerEntrenador_controller_1.obtenerTodosLosEntrenadores);
        this.router.get('/entrenadores/:id', auth_middleware_1.requirePropiaCuentaOAdmin, obtenerEntrenador_controller_1.obtenerPorId);
        this.router.post('/entrenadores/registrar', auth_middleware_1.requireOrganizador, createUsuario_controller_1.registrarEntrenador);
        this.router.get('/entrenadores/clave/:clave_organizacion/paginado', auth_middleware_1.requireOrganizador, obtenerEntrenador_controller_1.obtenerPorClaveOrganizacionPaginado);
        this.router.get('/entrenadores/clave/:clave_organizacion', auth_middleware_1.requireOrganizador, obtenerEntrenador_controller_1.obtenerPorClaveOrganizacion);
        this.router.get('/entrenadores/verificar-correo/:correo', auth_middleware_1.requireOrganizador, obtenerEntrenador_controller_1.obtenerPorCorreo);
        this.router.get('/entrenadores/verificar-curp/:curp', auth_middleware_1.requireOrganizador, obtenerEntrenador_controller_1.obtenerPorCURP);
    }
}
const entrenadorRoutes = new EntrenadorRoutes();
exports.default = entrenadorRoutes.router;
