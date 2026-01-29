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
// models/catalogos/CatalogoTarjeta.ts
const mongoose_1 = __importStar(require("mongoose"));
const catalogoTarjetaSchema = new mongoose_1.Schema({
    codigo: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },
    nombre: {
        type: String,
        required: true,
        trim: true
    },
    descripcion: {
        type: String,
        required: true,
        trim: true
    },
    tipo_tarjeta: {
        type: String,
        enum: ['amarilla', 'roja', 'ambas'],
        required: true
    },
    categoria: {
        type: String,
        enum: ['conducta', 'juego', 'tecnica', 'otra'],
        default: 'conducta'
    },
    aplica_a: {
        type: String,
        enum: ['jugador', 'entrenador', 'ambos'],
        default: 'jugador'
    },
    activo: {
        type: Boolean,
        default: true
    },
    orden: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true,
    collection: 'catalogo_tarjetas'
});
// Índices
catalogoTarjetaSchema.index({ codigo: 1 }, { unique: true });
catalogoTarjetaSchema.index({ activo: 1, tipo_tarjeta: 1 });
catalogoTarjetaSchema.index({ aplica_a: 1 });
exports.default = mongoose_1.default.model('CatalogoTarjeta', catalogoTarjetaSchema);
