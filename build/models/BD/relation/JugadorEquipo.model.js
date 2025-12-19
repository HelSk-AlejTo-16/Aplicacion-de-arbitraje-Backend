"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const jugadorEquipoSchema = new mongoose_1.Schema({
    id_jugador: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Participante',
        required: true,
        index: true
    },
    id_equipo: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Equipo',
        required: true,
        index: true
    },
    fecha_inscripcion: {
        type: Date,
        default: Date.now
    },
    fecha_baja: Date,
    estado: {
        type: String,
        enum: ['activo', 'lesionado', 'suspendido', 'inactivo'],
        default: 'activo'
    },
    configuracion: {
        posicion_principal: { type: String, required: true },
        posiciones_secundarias: [String],
        numero_camiseta: { type: Number, required: true },
        pie_dominante: {
            type: String,
            enum: ['derecho', 'izquierdo', 'ambidiestro'],
            required: true
        }
    },
    estadisticas: {
        partidos_jugados: { type: Number, default: 0 },
        goles: { type: Number, default: 0 },
        asistencias: { type: Number, default: 0 },
        faltas: { type: Number, default: 0 },
        tarjetas_amarillas: { type: Number, default: 0 },
        tarjetas_rojas: { type: Number, default: 0 },
        minutos_jugados: { type: Number, default: 0 }
    },
    historial_numeros: [{
            numero: Number,
            temporada: String,
            fecha_asignacion: Date,
            fecha_cambio: Date
        }]
}, { timestamps: true });
exports.default = (0, mongoose_1.model)('JugadorEquipo', jugadorEquipoSchema);
