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
// models/Observacion.ts
const mongoose_1 = __importStar(require("mongoose"));
// --- SCHEMAS ---
const evaluacionArbitrajeSchema = new mongoose_1.Schema({
    id_arbitro: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Arbitro', required: true },
    calificacion: { type: Number, min: 1, max: 10, required: true },
    control_partido: { type: String, enum: ['excelente', 'bueno', 'regular', 'malo', 'perdio_control'] },
    condicion_fisica: { type: String, enum: ['apta', 'inapta'] },
    uso_tarjetas: { type: String, enum: ['adecuado', 'excesivo', 'insuficiente'] },
    observaciones_texto: String
}, { _id: false });
const evaluacionEntrenadorSchema = new mongoose_1.Schema({
    nombre_entrenador: String,
    area_tecnica: { type: String, enum: ['respetuoso', 'protesta_constante', 'agresivo'] },
    vestimenta: { type: String, enum: ['formal', 'deportiva', 'inadecuada'] },
    conducta: { type: Number, min: 1, max: 10 },
    observaciones_texto: String
}, { _id: false });
const evaluacionEquipoSchema = new mongoose_1.Schema({
    id_equipo: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Equipo', required: true },
    comportamiento_jugadores: { type: Number, min: 1, max: 10 },
    comportamiento_cuerpo_tecnico: { type: Number, min: 1, max: 10 },
    fair_play: { type: Boolean, default: true },
    uniformes_correctos: { type: Boolean, default: true },
    retrasos_provocados: { type: Boolean, default: false },
    observaciones_texto: String
}, { _id: false });
const evaluacionPublicoSchema = new mongoose_1.Schema({
    comportamiento_local: { type: Number, min: 1, max: 10 },
    comportamiento_visitante: { type: Number, min: 1, max: 10 },
    incidentes_seguridad: { type: Boolean, default: false },
    lanzamiento_objetos: { type: Boolean, default: false },
    invasiones_cancha: { type: Boolean, default: false },
    canticos_ofensivos: { type: Boolean, default: false },
    aforo_aproximado: Number,
    detalles_incidentes: String
}, { _id: false });
const instalacionesSchema = new mongoose_1.Schema({
    estado_cancha: { type: Number, min: 1, max: 10 },
    iluminacion: String,
    vestuarios: String,
    seguridad_presente: { type: Boolean, default: false }
}, { _id: false });
// Schema Principal
const observacionSchema = new mongoose_1.Schema({
    id_partido: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Partido',
        required: true,
        index: true // Importante para buscar reportes por partido
    },
    id_observador: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Usuario', // O 'Observador' según tu auth
        required: true
    },
    fecha_reporte: { type: Date, default: Date.now },
    general: {
        nivel_partido: String,
        intensidad: String,
        resumen_global: { type: String, required: true }
    },
    arbitraje: evaluacionArbitrajeSchema,
    equipo_local: {
        evaluacion: evaluacionEquipoSchema,
        entrenador: evaluacionEntrenadorSchema
    },
    equipo_visitante: {
        evaluacion: evaluacionEquipoSchema,
        entrenador: evaluacionEntrenadorSchema
    },
    publico: evaluacionPublicoSchema,
    instalaciones: instalacionesSchema,
    multimedia: [String], // Array de URLs
    estado_reporte: {
        type: String,
        enum: ['borrador', 'enviado', 'revisado'],
        default: 'borrador'
    }
}, {
    timestamps: true
});
// Índice compuesto único: Un observador solo puede hacer un reporte por partido (opcional)
observacionSchema.index({ id_partido: 1, id_observador: 1 }, { unique: true });
exports.default = mongoose_1.default.model('Observacion', observacionSchema);
