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
const numeroOcupadoSchema = new mongoose_1.Schema({
    numero: {
        type: Number,
        required: true
    },
    id_jugador: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Participante',
        required: true
    },
    fecha_asignacion: {
        type: Date,
        default: Date.now
    },
    estado: {
        type: String,
        enum: ['activo', 'inactivo', 'retirado'],
        default: 'activo'
    }
});
const equipoSchema = new mongoose_1.Schema({
    clave_organizador: {
        type: String,
        required: true,
        index: true
    },
    clave_entrenador: {
        type: String,
        required: true,
        index: true
    },
    clave_organizacion: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    nombre_equipo: {
        type: String,
        required: true,
        trim: true
    },
    logo_equipo: String,
    datos_equipo: {
        fecha_creacion: {
            type: Date,
            required: true
        },
        lugar_residencia: {
            colonia: String,
            municipio: String,
            estado: String,
            comunidad: String
        },
        numero_licencia: String,
        nombre_franquicia: String
    },
    numeros_camiseta: {
        disponibles: [{
                type: Number,
                min: 1,
                max: 99
            }],
        ocupados: [numeroOcupadoSchema],
        numeros_retirados: [{
                type: Number,
                min: 1,
                max: 99
            }]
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
    },
    estado: {
        type: String,
        enum: ['activo', 'inactivo', 'suspendido'],
        default: 'activo'
    }
}, {
    timestamps: true
});
exports.default = mongoose_1.default.model('Equipo', equipoSchema);
