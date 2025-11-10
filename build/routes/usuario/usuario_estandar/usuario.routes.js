"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// routes/usuario.routes.ts
const express_1 = require("express");
const usuario_controller_1 = require("../../../controllers/usuario/Usuario_estandar/usuario.controller");
class UsuarioRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // Ruta unificada para registro de cualquier tipo de usuario
        this.router.post('/usuarios/registrar/:tipo', usuario_controller_1.registrarUsuario);
        // Rutas específicas para mejor semántica
        this.router.post('/usuarios/organizador/registrar', usuario_controller_1.registrarOrganizador);
        this.router.post('/usuarios/participante/registrar', usuario_controller_1.registrarParticipante);
        this.router.post('/usuarios/entrenador/registrar', usuario_controller_1.registrarEntrenador);
        this.router.post('/usuarios/arbitro/registrar', usuario_controller_1.registrarArbitro);
    }
}
const usuarioRoutes = new UsuarioRoutes();
exports.default = usuarioRoutes.router;
