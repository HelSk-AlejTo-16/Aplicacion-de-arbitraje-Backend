"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
// src/models/BD/RefreshToken.model.ts
const mongoose_1 = __importStar(require("mongoose"));
const RefreshTokenSchema = new mongoose_1.Schema({
    usuarioId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true,
        index: true, // Índice para búsquedas rápidas por usuario
    },
    token: {
        type: String,
        required: true,
        unique: true, // No puede haber tokens duplicados
        index: true, // Índice para búsquedas rápidas por token
    },
    expiresAt: {
        type: Date,
        required: true,
        index: true, // Índice para el TTL
    },
    deviceInfo: {
        userAgent: String,
        ip: String,
        device: String,
    },
}, {
    timestamps: true, // Agrega createdAt y updatedAt automáticamente
    collection: 'refresh_tokens',
});
// ⭐ TTL Index - MongoDB eliminará automáticamente documentos expirados
RefreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
// Índice compuesto para búsquedas por usuario y token
RefreshTokenSchema.index({ usuarioId: 1, token: 1 });
// Método para verificar si el token ha expirado
RefreshTokenSchema.methods.isExpired = function () {
    return this.expiresAt < new Date();
};
// Método estático para limpiar tokens expirados manualmente
RefreshTokenSchema.statics.limpiarTokensExpirados = async function () {
    const result = await this.deleteMany({
        expiresAt: { $lt: new Date() },
    });
    return result.deletedCount || 0;
};
// Método estático para revocar todos los tokens de un usuario
RefreshTokenSchema.statics.revocarTodosPorUsuario = async function (usuarioId) {
    const result = await this.deleteMany({ usuarioId });
    return result.deletedCount || 0;
};
const RefreshToken = mongoose_1.default.model('RefreshToken', RefreshTokenSchema);
exports.default = RefreshToken;
