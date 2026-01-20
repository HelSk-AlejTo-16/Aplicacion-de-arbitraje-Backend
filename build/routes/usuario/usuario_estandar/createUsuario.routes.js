"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// routes/usuario.routes.ts
const express_1 = require("express");
const createUsuario_controller_1 = require("../../../controllers/usuario/create/createUsuario.controller");
const auth_middleware_1 = require("../../../middleware/auth/auth.middleware");
const upload_middleware_1 = require("../../../middleware/upload/upload.middleware");
const formDataParser_middleware_1 = require("../../../middleware/formDataParser.middleware.ts/formDataParser.middleware");
class UsuarioRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // Ruta unificada para registro de cualquier tipo de usuario
        this.router.post('/usuarios/registrar/:tipo', (0, auth_middleware_1.authRole)([auth_middleware_1.TipoUsuario.ORGANIZADOR]), upload_middleware_1.uploadDocumentosParticipante, formDataParser_middleware_1.parseFormDataToNested, createUsuario_controller_1.registrarUsuario);
        // Rutas específicas para mejor semántica
        this.router.post('/usuarios/organizador/registrar', auth_middleware_1.verificarTokenMiddleware, upload_middleware_1.uploadDocumentosOrganizador, formDataParser_middleware_1.parseFormDataToNested, createUsuario_controller_1.registrarOrganizador);
        this.router.post('/participantes/registrar', (0, auth_middleware_1.authRole)([auth_middleware_1.TipoUsuario.ORGANIZADOR, auth_middleware_1.TipoUsuario.ENTRENADOR]), upload_middleware_1.uploadDocumentosParticipante, formDataParser_middleware_1.parseFormDataToNested, createUsuario_controller_1.registrarParticipante);
        this.router.post('/usuarios/entrenador/registrar', (0, auth_middleware_1.authRole)([auth_middleware_1.TipoUsuario.ORGANIZADOR]), upload_middleware_1.uploadDocumentosEntrenador, formDataParser_middleware_1.parseFormDataToNested, createUsuario_controller_1.registrarEntrenador);
        this.router.post('/usuarios/arbitro/registrar', ...(0, auth_middleware_1.authRole)([auth_middleware_1.TipoUsuario.ORGANIZADOR]), upload_middleware_1.uploadDocumentosArbitro, formDataParser_middleware_1.parseFormDataToNested, createUsuario_controller_1.registrarArbitro);
        this.router.post('/usuarios/observador/registrar', (0, auth_middleware_1.authRole)([auth_middleware_1.TipoUsuario.ORGANIZADOR, auth_middleware_1.TipoUsuario.ENTRENADOR]), upload_middleware_1.uploadDocumentosObservador, createUsuario_controller_1.registrarObservador);
    }
}
const usuarioRoutes = new UsuarioRoutes();
exports.default = usuarioRoutes.router;
