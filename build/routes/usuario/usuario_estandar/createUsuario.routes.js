"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// routes/usuario.routes.ts
const express_1 = require("express");
const multer_1 = __importDefault(require("multer")); // Importa multer
const createUsuario_controller_1 = require("../../../controllers/usuario/create/createUsuario.controller");
const auth_middleware_1 = require("../../../middleware/auth/auth.middleware");
const upload_middleware_1 = require("../../../middleware/upload/upload.middleware");
// Configura multer aquí o importa desde un archivo de configuración
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        cb(null, './uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});
const upload = (0, multer_1.default)({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});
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
