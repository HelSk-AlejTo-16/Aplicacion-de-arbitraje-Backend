"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.iniciarLimpiezaTokens = void 0;
// src/jobs/cleanupTokens.job.ts
const node_cron_1 = __importDefault(require("node-cron"));
const login_user_service_1 = __importDefault(require("../services/loginService/login_user.service"));
/**
 * Ejecuta limpieza de tokens expirados cada día a las 3 AM
 */
const iniciarLimpiezaTokens = () => {
    node_cron_1.default.schedule('0 3 * * *', async () => {
        console.log('🧹 Iniciando limpieza de tokens expirados...');
        try {
            const tokensEliminados = await login_user_service_1.default.limpiarTokensExpirados();
            console.log(`✅ Limpieza completada: ${tokensEliminados} tokens eliminados`);
        }
        catch (error) {
            console.error('❌ Error en limpieza de tokens:', error);
        }
    });
    console.log('✅ Cron job de limpieza de tokens configurado');
};
exports.iniciarLimpiezaTokens = iniciarLimpiezaTokens;
// Instalación: npm install node-cron @types/node-cron
