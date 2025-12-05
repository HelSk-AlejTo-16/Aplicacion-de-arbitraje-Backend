"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const actualizarObservador_controller_1 = require("../../../controllers/usuario/observador/actualizarObservador.controller");
const createUsuario_controller_1 = require("../../../controllers/usuario/create/createUsuario.controller");
const obtenerObservador_controller_1 = require("../../../controllers/usuario/observador/obtenerObservador.controller");
class ObservadorRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        this.router.put('/observadores/:id', actualizarObservador_controller_1.actualizarObservador);
        this.router.get('/observadores', obtenerObservador_controller_1.obtenerTodosLosObservadores);
        this.router.get('/observadores/:id', obtenerObservador_controller_1.obtenerPorId);
        this.router.post('/observadores/registrar', createUsuario_controller_1.registrarObservador);
        this.router.get('/observadores/clave/:clave_organizacion', obtenerObservador_controller_1.obtenerPorClaveOrganizacion);
        this.router.get('/observadores/verificar-correo/:correo', obtenerObservador_controller_1.obtenerPorCorreo);
        this.router.get('/observadores/verificar-curp/:curp', obtenerObservador_controller_1.obtenerPorCURP);
    }
}
const arbitroRoutes = new ObservadorRoutes();
exports.default = arbitroRoutes.router;
