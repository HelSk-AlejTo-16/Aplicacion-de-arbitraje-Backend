"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// routes/usuario.routes.ts
const express_1 = require("express");
const createUsuario_controller_1 = require("../../../controllers/usuario/create/createUsuario.controller");
const auth_middleware_1 = require("../../../middleware/auth/auth.middleware");
const upload_middleware_1 = require("../../../middleware/upload/upload.middleware");
class UsuarioRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // Ruta unificada para registro de cualquier tipo de usuario
        this.router.post('/usuarios/registrar/:tipo', auth_middleware_1.requireOrganizador, createUsuario_controller_1.registrarUsuario);
        // Rutas específicas para mejor semántica
        this.router.post('/usuarios/observador/registrar', auth_middleware_1.requireOrganizador, createUsuario_controller_1.registrarObservador);
        this.router.post('/usuarios/organizador/registrar', auth_middleware_1.requireOrganizador, createUsuario_controller_1.registrarOrganizador);
        this.router.post('/usuarios/participante/registrar', auth_middleware_1.requireOrganizador, upload_middleware_1.uploadDocumentosParticipante, createUsuario_controller_1.registrarParticipante);
        this.router.post('/usuarios/entrenador/registrar', auth_middleware_1.requireOrganizador, createUsuario_controller_1.registrarEntrenador);
        this.router.post('/usuarios/observador/registrar', createUsuario_controller_1.registrarObservador);
        this.router.post('/usuarios/organizador/registrar', createUsuario_controller_1.registrarOrganizador);
        // IMPORTANTE: Agrega multer SOLO a la ruta de participantes
        this.router.post('/participantes/registrar', upload.fields([
            { name: 'permiso_tutor', maxCount: 1 },
            { name: 'ine_tutor', maxCount: 1 },
            { name: 'acta_nacimiento', maxCount: 1 },
            { name: 'boleta_calificacion', maxCount: 1 },
            { name: 'RUA', maxCount: 1 }
        ]), createUsuario_controller_1.registrarParticipante);
        this.router.post('/usuarios/entrenador/registrar', createUsuario_controller_1.registrarEntrenador);
    }
}
const usuarioRoutes = new UsuarioRoutes();
exports.default = usuarioRoutes.router;
