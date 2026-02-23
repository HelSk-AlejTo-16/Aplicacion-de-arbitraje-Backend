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
// models/BD/BracketTorneo.ts
const mongoose_1 = __importStar(require("mongoose"));
const PartidoBracketSchema = new mongoose_1.Schema({
    id_partido: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Partido' },
    posicion: { type: Number, required: true },
    equipo_local: String,
    equipo_visitante: String,
    ganador: String,
    origen_local: {
        numero_ronda: Number,
        posicion: Number,
    },
    origen_visitante: {
        numero_ronda: Number,
        posicion: Number,
    },
}, { _id: false });
const RondaBracketSchema = new mongoose_1.Schema({
    numero_ronda: { type: Number, required: true },
    nombre: { type: String, required: true },
    partidos: [PartidoBracketSchema],
    estado: {
        type: String,
        enum: ['pendiente', 'en_curso', 'completada'],
        default: 'pendiente',
    },
}, { _id: false });
const BracketTorneoSchema = new mongoose_1.Schema({
    id_liga: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Liga',
        required: true,
    },
    id_categoria: {
        type: String,
        required: true,
    },
    rondas: [RondaBracketSchema],
    estado: {
        type: String,
        enum: ['pendiente', 'en_curso', 'finalizado'],
        default: 'pendiente',
    },
    campeon: String,
}, { timestamps: true });
BracketTorneoSchema.index({ id_liga: 1, id_categoria: 1 }, { unique: true });
exports.default = mongoose_1.default.model('BracketTorneo', BracketTorneoSchema);
