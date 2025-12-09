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
// models/Categoria.ts
const mongoose_1 = __importStar(require("mongoose"));
const categoriaSchema = new mongoose_1.Schema({
    nombre_categoria: {
        type: String,
        required: true
    },
    codigo_categoria: {
        type: String,
        enum: ['SUB-7', 'SUB-9', 'SUB-11',
            'SUB-13-M', 'SUB-13-F',
            'SUB-15-M', 'SUB-15-F',
            'SUB-17-M', 'SUB-17-F',
            'LIBRE-M', 'LIBRE-F', 'VETERANOS-M', 'VETERANOS-F']
    },
    configuracion_edad: {
        edad_minima: {
            type: Number,
            required: true,
        },
        edad_maxima: {
            type: Number,
            required: true,
        },
        descripcion_edad: {
            type: String,
            required: true,
        }
    },
    configuracion_juego: {
        duracion_partido: {
            type: String,
            required: true
        },
        tamaño_cancha: {
            type: String,
            required: true
        },
        tamaño_balon: {
            type: Number,
            required: false
        },
        tipo_partido: {
            type: String,
            required: true,
        }
    },
    descripcion: {
        type: String,
        required: true
    },
    genero: {
        type: String,
        enum: ['masculino', 'femenino', 'mixto'],
        default: 'mixto',
    },
    activa: {
        type: Boolean,
        default: true
    },
    orden: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});
// ÍNDICES
categoriaSchema.index({ codigo_categoria: 1 }, { unique: true });
categoriaSchema.index({ activa: 1, orden: 1 });
categoriaSchema.index({ tipo_futbol: 1, nivel: 1 });
// MÉTODO: Verificar si un jugador con cierta edad puede participar
categoriaSchema.methods.puedeParticiparPorEdad = function (edad) {
    return edad >= this.configuracion_edad.edad_minima &&
        edad <= this.configuracion_edad.edad_maxima;
};
// MÉTODO ESTÁTICO: Obtener por tipo de fútbol
categoriaSchema.statics.obtenerPorTipo = function (tipo) {
    return this.find({
        tipo_partido: tipo,
        activa: true
    }).sort({ orden: 1 });
};
// MÉTODO ESTÁTICO: Buscar categoría apropiada para un jugador
categoriaSchema.statics.buscarParaJugador = function (edad, genero) {
    const filtro = {
        activa: true,
        'configuracion_edad.edad_minima': { $lte: edad },
        'configuracion_edad.edad_maxima': { $gte: edad }
    };
    if (genero && genero !== 'mixto') {
        filtro.$or = [
            { genero: genero },
            { genero: 'mixto' }
        ];
    }
    return this.find(filtro).sort({ orden: 1 });
};
exports.default = mongoose_1.default.model('Categoria', categoriaSchema);
