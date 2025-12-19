"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const equipoSchema = new mongoose_1.Schema({
    clave_organizador: { type: String, required: true, index: true },
    clave_entrenador: { type: String, required: true, index: true },
    clave_organizacion: { type: String, required: true, unique: true },
    nombre_equipo: { type: String, required: true },
    logo_equipo: String,
    datos_equipo: {
        fecha_creacion: { type: Date, required: true },
        lugar_residencia: {
            colonia: String,
            municipio: String,
            estado: String
        },
        numero_licencia: String
    },
    numeros_camiseta: {
        disponibles: [Number],
        retirados: [Number]
    },
    estado: {
        type: String,
        enum: ['activo', 'inactivo', 'suspendido'],
        default: 'activo'
    }
}, { timestamps: true });
exports.default = (0, mongoose_1.model)('Equipo', equipoSchema);
