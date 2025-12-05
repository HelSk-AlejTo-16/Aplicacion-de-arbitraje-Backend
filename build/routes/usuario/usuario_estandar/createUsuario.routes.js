"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// routes/usuario.routes.ts
const express_1 = require("express");
const createUsuario_controller_1 = require("../../../controllers/usuario/create/createUsuario.controller");
class UsuarioRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // Ruta unificada para registro de cualquier tipo de usuario
        this.router.post('/usuarios/registrar/:tipo', createUsuario_controller_1.registrarUsuario);
        // Rutas específicas para mejor semántica
        this.router.post('/usuarios/observador/registrar', createUsuario_controller_1.registrarObservador);
        this.router.post('/usuarios/organizador/registrar', createUsuario_controller_1.registrarOrganizador);
        this.router.post('/usuarios/participante/registrar', createUsuario_controller_1.registrarParticipante);
        this.router.post('/usuarios/entrenador/registrar', createUsuario_controller_1.registrarEntrenador);
    }
}
const usuarioRoutes = new UsuarioRoutes();
exports.default = usuarioRoutes.router;
