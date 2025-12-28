"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const login_user_controller_1 = require("../../controllers/loginController/login_user.controller");
const auth_middleware_1 = require("../../middleware/auth/auth.middleware");
class AuthRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // Login para cualquier tipo de usuario
        this.router.post('/login', login_user_controller_1.loginController);
        // Refresh token endpoint
        this.router.post('/refresh-token', login_user_controller_1.refreshTokenController);
        // Logout
        this.router.post('/logout', auth_middleware_1.verificarTokenMiddleware, login_user_controller_1.logoutController);
        // Perfil del usuario autenticado
        this.router.get('/perfil', auth_middleware_1.verificarTokenMiddleware, async (req, res) => {
            // ... (mismo código que ya tienes)
        });
        // Verificar token (ahora verifica access token)
        this.router.get('/verify-token', auth_middleware_1.verificarTokenMiddleware, (req, res) => {
            res.json({
                success: true,
                usuario: req.usuario,
                message: 'Access token válido',
                token_type: 'access'
            });
        });
        // Health check
        this.router.get('/health', (req, res) => {
            res.json({
                success: true,
                message: 'Sistema de autenticación funcionando',
                timestamp: new Date().toISOString()
            });
        });
    }
}
const authRoutes = new AuthRoutes();
exports.default = authRoutes.router;
