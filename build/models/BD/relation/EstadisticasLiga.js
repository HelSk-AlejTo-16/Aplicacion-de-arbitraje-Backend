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
const mongoose_1 = __importStar(require("mongoose"));
const estadisticasLigaSchema = new mongoose_1.Schema({
    id_liga: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Liga',
        required: true,
        index: true
    },
    id_equipo: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Equipo',
        required: true,
        index: true
    },
    clave_organizacion: {
        type: String,
        required: true,
        index: true
    },
    estadisticas: {
        partidos_jugados: { type: Number, default: 0 },
        partidos_ganados: { type: Number, default: 0 },
        partidos_empatados: { type: Number, default: 0 },
        partidos_perdidos: { type: Number, default: 0 },
        goles_favor: { type: Number, default: 0 },
        goles_contra: { type: Number, default: 0 },
        puntos: { type: Number, default: 0 },
        disciplina: {
            tarjetas_amarillas: { type: Number, default: 0 },
            tarjetas_rojas: { type: Number, default: 0 },
            tarjetas_azules: { type: Number, default: 0 },
            incidencias_publica: { type: Number, default: 0 }
        }
    }
}, {
    timestamps: true
});
// Índice compuesto para que un equipo solo tenga un documento de estadísticas por liga
estadisticasLigaSchema.index({ id_liga: 1, id_equipo: 1 }, { unique: true });
exports.default = mongoose_1.default.model('EstadisticasLiga', estadisticasLigaSchema);
