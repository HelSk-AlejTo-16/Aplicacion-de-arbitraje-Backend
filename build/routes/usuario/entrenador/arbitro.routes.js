"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const actualizarArbitro_controller_1 = require("../../../controllers/usuario/Arbitro/actualizarArbitro.controller");
const auth_middleware_1 = require("../../../middleware/auth/auth.middleware");
const createUsuario_controller_1 = require("../../../controllers/usuario/create/createUsuario.controller");
const obtenerArbitro_controller_1 = require("../../../controllers/usuario/Arbitro/obtenerArbitro.controller");
class ArbitroRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // Actualizar arbitro existente (por ID)
        this.router.put('/arbitros/:id', auth_middleware_1.requireOrganizador, actualizarArbitro_controller_1.actualizarArbitro);
        //Rutas Get
        this.router.get('/arbitros', auth_middleware_1.requirePropiaCuentaOAdmin, obtenerArbitro_controller_1.obtenerTodosLosArbitros);
        this.router.get('/arbitros/:id', auth_middleware_1.requirePropiaCuentaOAdmin, obtenerArbitro_controller_1.obtenerPorId);
        this.router.post('/arbitros/registrar', auth_middleware_1.requireOrganizador, createUsuario_controller_1.registrarArbitro);
        this.router.get('/arbitros/clave/:clave_organizacion/paginado', auth_middleware_1.requireOrganizador, obtenerArbitro_controller_1.obtenerPorClaveOrganizacionPaginado);
        this.router.get('/arbitros/verificar-correo/:correo', auth_middleware_1.requireOrganizador, obtenerArbitro_controller_1.obtenerPorCorreo);
        this.router.get('/arbitros/verificar-curp/:curp', auth_middleware_1.requireOrganizador, obtenerArbitro_controller_1.obtenerPorCURP);
    }
}
const arbitroRoutes = new ArbitroRoutes();
exports.default = arbitroRoutes.router;
