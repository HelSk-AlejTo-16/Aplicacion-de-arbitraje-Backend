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
// models/Usuario.ts
const mongoose_1 = __importStar(require("mongoose"));
//Subdocumento de calificación.
const usuarioSchema = new mongoose_1.Schema({
    tipo: {
        type: String,
        enum: ['organizador', 'participante', 'entrenador', 'arbitro', 'observador'],
        required: true
    },
    clave_organizacion: {
        type: String,
        required: true
    },
    id_usuario: {
        type: String,
        required: true
    },
    datos_personales: {
        nombre: { type: String, required: true },
        apellido_p: { type: String, required: true },
        apellido_m: { type: String, required: true },
        fecha_nacimiento: { type: Date, required: true },
        curp: { type: String, required: true, unique: true },
        correo: { type: String, lowercase: true },
        contraseña: { type: String },
        telefono: String,
        sexo: { type: String, enum: ['M', 'F', 'H'] },
        foto: String,
        lugar_nacimiento: String,
        lugar_residencia: {
            cp: String,
            calle: String,
            colonia: String,
            municipio: { type: String, required: true },
            estado: { type: String, required: true },
            pais: { type: String, default: 'México' }
        }
    },
    configuracion: {
        notificaciones_email: { type: Boolean, default: true },
        tema_oscuro: { type: Boolean, default: false },
        idioma: { type: String, default: 'es' }
    },
    datos_especificos: {
        type: mongoose_1.Schema.Types.Mixed,
        required: true
    },
    estado: {
        type: String,
        enum: ['activo', 'inactivo', 'suspendido'],
        default: 'activo'
    },
    fecha_creacion: {
        type: Date,
        default: Date.now
    },
    fecha_actualizacion: {
        type: Date,
        default: Date.now
    },
    configuracion_seguridad: {
        debe_cambiar_contraseña: {
            type: Boolean,
            default: true
        },
        ultima_actualizacion_pass: {
            type: Date
        }
    },
    fecha_eliminacion: Date
}, {
    timestamps: true,
    collection: 'usuarios'
});
exports.default = mongoose_1.default.model('Usuario', usuarioSchema);
