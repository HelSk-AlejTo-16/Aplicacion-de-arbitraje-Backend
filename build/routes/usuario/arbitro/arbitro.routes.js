"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const actualizarArbitro_controller_1 = require("../../../controllers/usuario/Arbitro/actualizarArbitro.controller");
const createUsuario_controller_1 = require("../../../controllers/usuario/create/createUsuario.controller");
const obtenerArbitro_controller_1 = require("../../../controllers/usuario/Arbitro/obtenerArbitro.controller");
class ArbitroRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // Actualizar arbitro existente (por ID)
        this.router.put('/arbitros/:id', actualizarArbitro_controller_1.actualizarArbitro);
        //Rutas Get
        this.router.get('/arbitros', obtenerArbitro_controller_1.obtenerTodosLosArbitros);
        this.router.get('/arbitros/:id', obtenerArbitro_controller_1.obtenerPorId);
        this.router.post('/arbitros/registrar', createUsuario_controller_1.registrarArbitro);
        this.router.get('/arbitros/clave/:clave_organizacion/paginado', obtenerArbitro_controller_1.obtenerPorClaveOrganizacionPaginado);
        this.router.get('/arbitros/verificar-correo/:correo', obtenerArbitro_controller_1.obtenerPorCorreo);
        this.router.get('/arbitros/verificar-curp/:curp', obtenerArbitro_controller_1.obtenerPorCURP);
    }
}
const arbitroRoutes = new ArbitroRoutes();
exports.default = arbitroRoutes.router;
