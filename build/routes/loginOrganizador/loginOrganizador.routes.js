"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// routes/auth.routes.ts
const express_1 = require("express");
const loginOrganizador_controller_1 = require("../../controllers/loginOrganizador/loginOrganizador.controller");
const auth_middleware_1 = require("../../middleware/auth/auth.middleware");
const loginOrganizador_service_1 = __importDefault(require("../../services/loginOrganizador/loginOrganizador.service"));
const mongoose_1 = require("mongoose");
class LoginOrganizadorRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        this.router.post('/loginOrganizador', loginOrganizador_controller_1.loginOrganizadorController);
        this.router.get('/perfil-organizador', auth_middleware_1.verificarTokenMiddleware, async (req, res) => {
            try {
                // PRIMERO los logs
                console.log('=== DEBUG PERFIL BACKEND ===');
                console.log('Headers:', req.headers.authorization);
                console.log('req.organizador completo:', req.organizador);
                console.log('Tipo de req.organizador:', typeof req.organizador);
                console.log('Keys de req.organizador:', req.organizador ? Object.keys(req.organizador) : 'undefined');
                console.log('============================');
                // DESPUÉS extraer el ID
                const organizadorId = req.organizador?.organizadorId;
                console.log('✅ organizadorId extraído:', organizadorId);
                console.log('✅ Tipo de organizadorId:', typeof organizadorId);
                if (!organizadorId) {
                    console.log('❌ No hay organizadorId');
                    return res.status(401).json({
                        success: false,
                        message: 'No se proporcionó el ID del organizador',
                        debug: req.organizador // Para ver qué hay realmente
                    });
                }
                if (!(0, mongoose_1.isValidObjectId)(organizadorId)) {
                    console.log('❌ organizadorId no es válido como ObjectId');
                    return res.status(400).json({
                        success: false,
                        message: 'ID inválido - Formato incorrecto',
                        debug: { organizadorId, tipo: typeof organizadorId }
                    });
                }
                console.log('🔍 Buscando organizador en DB...');
                const organizador = await loginOrganizador_service_1.default.obtenerOrganizadorPorId(organizadorId);
                if (!organizador) {
                    console.log('❌ Organizador no encontrado en DB');
                    return res.status(404).json({
                        success: false,
                        message: 'Organizador no encontrado'
                    });
                }
                console.log('✅ Organizador encontrado, enviando respuesta');
                res.json({
                    success: true,
                    organizador
                });
            }
            catch (error) {
                console.error('💥 Error en perfil-organizador:', error);
                res.status(500).json({
                    success: false,
                    message: 'Error al obtener perfil',
                    error: error instanceof Error ? error.message : 'Error desconocido'
                });
            }
        });
    }
}
const loginOrganizadorRoutes = new LoginOrganizadorRoutes;
exports.default = loginOrganizadorRoutes.router;
