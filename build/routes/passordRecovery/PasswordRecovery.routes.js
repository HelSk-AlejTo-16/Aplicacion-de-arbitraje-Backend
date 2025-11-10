"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// routes/passwordRecovery.routes.ts
const express_1 = require("express");
const PasswordRecovery_controller_1 = __importDefault(require("../../controllers/passordRecovery/PasswordRecovery.controller"));
const auth_middleware_1 = require("../../middleware/auth/auth.middleware");
class PasswordRecoveryRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        this.router.post('/auth/forgot-password', PasswordRecovery_controller_1.default.solicitarRecuperacion);
        this.router.post('/auth/validate-token', PasswordRecovery_controller_1.default.validarToken);
        this.router.post('/auth/reset-password', PasswordRecovery_controller_1.default.restablecerContraseña);
        this.router.post('/auth/change-password', auth_middleware_1.verificarTokenMiddleware, PasswordRecovery_controller_1.default.cambiarContraseña);
    }
}
const passwordRecoveryRoutes = new PasswordRecoveryRoutes();
exports.default = passwordRecoveryRoutes.router;
