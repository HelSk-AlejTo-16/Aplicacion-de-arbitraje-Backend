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
// models/Partido.ts
const mongoose_1 = __importStar(require("mongoose"));
// ------------------------------------------------------------
// Schemas
// ------------------------------------------------------------
const JugadorPartidoSchema = new mongoose_1.Schema({
    id_jugador: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    nombre_completo: {
        type: String,
        required: true,
        trim: true
    },
    numero_camiseta: {
        type: Number,
        required: true,
        min: 1,
        max: 99
    },
    posicion: {
        type: String,
        required: true,
        trim: true
    },
    es_titular: {
        type: Boolean,
        required: true,
        default: false
    },
    capitán: {
        type: Boolean,
        default: false
    },
    estadisticas: {
        goles: {
            type: Number,
            default: 0,
            min: 0
        },
        asistencias: {
            type: Number,
            default: 0,
            min: 0
        },
        minutos_jugados: {
            type: Number,
            default: 0,
            min: 0
        }
    }
}, { _id: false });
const EventoPartidoSchema = new mongoose_1.Schema({
    tipo: {
        type: String,
        required: true,
        enum: ['gol', 'tarjeta_amarilla', 'tarjeta_roja', 'cambio', 'falta', 'tiro', 'penal', 'incidencia', 'otro']
    },
    minuto: {
        type: Number,
        required: true,
        min: 0,
        max: 130 // Permite tiempo extra
    },
    hora: {
        type: String,
        required: true,
        match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/ // Formato HH:MM
    },
    equipo: {
        type: String,
        required: true,
        enum: ['local', 'visitante']
    },
    jugador: {
        id_jugador: {
            type: mongoose_1.Schema.Types.ObjectId,
            ref: 'Usuario',
            required: true
        },
        nombre: {
            type: String,
            required: true,
            trim: true
        },
        numero: {
            type: Number,
            required: true,
            min: 1,
            max: 99
        }
    },
    datos_adicionales: {
        type: mongoose_1.Schema.Types.Mixed,
        default: {}
    }
}, { _id: false });
const EquipoPartidoSchema = new mongoose_1.Schema({
    id_equipo: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Equipo',
        required: true
    },
    nombre: {
        type: String,
        required: true,
        trim: true
    },
    alineacion_titular: [JugadorPartidoSchema],
    suplentes: [JugadorPartidoSchema]
}, { _id: false });
const SancionPosteriorSchema = new mongoose_1.Schema({
    id_jugador: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    nombre: {
        type: String,
        required: true,
        trim: true
    },
    sancion: {
        type: String,
        required: true,
        trim: true
    },
    motivo: {
        type: String,
        required: true,
        trim: true
    },
    partidos_suspendidos: {
        type: Number,
        required: true,
        min: 0
    },
    fecha_inicio_suspension: {
        type: Date,
        required: true
    },
    fecha_fin_suspension: {
        type: Date,
        required: true
    }
}, { _id: false });
// ------------------------------------------------------------
// Main Schema
// ------------------------------------------------------------
const PartidoSchema = new mongoose_1.Schema({
    codigo_unico: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        index: true
    },
    id_jornada: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Jornada',
        required: false,
        index: true
    },
    id_bracket: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'BracketTorneo',
        required: false,
        index: true
    },
    id_liga: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Liga',
        required: true,
        index: true
    },
    // id_categoria: {
    //   type: Schema.Types.ObjectId,
    //   ref: 'Categoria',
    //   required: true,
    //   index: true
    // },
    id_categoria: {
        type: String,
        required: true
    },
    equipos: {
        local: {
            type: EquipoPartidoSchema,
            required: true
        },
        visitante: {
            type: EquipoPartidoSchema,
            required: true
        }
    },
    eventos: {
        type: [EventoPartidoSchema],
        default: []
    },
    resultado: {
        goles_local: {
            type: Number,
            default: 0,
            min: 0
        },
        goles_visitante: {
            type: Number,
            default: 0,
            min: 0
        },
        goles_detalle: [{
                id_jugador: {
                    type: mongoose_1.Schema.Types.ObjectId,
                    ref: 'Usuario',
                    required: true
                },
                jugador_nombre: {
                    type: String,
                    required: true
                },
                numero_camiseta: {
                    type: Number,
                    required: true
                },
                minuto: {
                    type: Number,
                    required: true
                },
                es_penal: {
                    type: Boolean,
                    default: false
                },
                asistencia_id: {
                    type: mongoose_1.Schema.Types.ObjectId,
                    ref: 'Usuario'
                },
                asistencia_nombre: String
            }]
    },
    arbitraje: {
        id_arbitro_principal: {
            type: mongoose_1.Schema.Types.ObjectId,
            ref: 'Usuario',
            required: true
        },
        arbitros_asistentes: [{
                type: mongoose_1.Schema.Types.ObjectId,
                ref: 'Usuario'
            }],
        observaciones: String,
        incidencias_arbitrales: [{
                minuto: Number,
                descripcion: String,
                accion_tomada: String
            }]
    },
    cancha: {
        id_cancha: {
            type: mongoose_1.Schema.Types.ObjectId,
            ref: 'Cancha',
            required: true
        },
        nombre: {
            type: String,
            required: true
        },
        direccion: {
            type: String,
            required: true
        },
        condiciones: String,
        observaciones: String
    },
    horarios: {
        programado: {
            fecha: {
                type: Date,
                required: true
            },
            hora_inicio: {
                type: String,
                required: true,
                match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
            },
            hora_termino: {
                type: String,
                required: true,
                match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
            }
        },
        real: {
            hora_inicio: String,
            hora_termino: String,
            duracion_real: Number,
            motivo_retraso: String,
            tiempo_adicional: Number
        }
    },
    sanciones_posteriores: [SancionPosteriorSchema],
    condiciones_climaticas: {
        temperatura: Number,
        clima: String,
        humedad: Number,
        viento: String
    },
    estado: {
        type: String,
        enum: ['programado', 'en_juego', 'finalizado', 'cancelado', 'suspendido'],
        default: 'programado',
        index: true
    },
    acta_cerrada: {
        type: Boolean,
        default: false,
        index: true
    },
    confirmaciones: {
        arbitro_principal: {
            type: Boolean,
            default: false
        },
        capitan_local: {
            type: Boolean,
            default: false
        },
        capitan_visitante: {
            type: Boolean,
            default: false
        },
        delegado_local: {
            type: Boolean,
            default: false
        },
        delegado_visitante: {
            type: Boolean,
            default: false
        }
    },
    metadata: {
        version_acta: {
            type: Number,
            default: 1
        },
        hash_validacion: String,
        dispositivo_registro: String,
        ip_registro: String
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});
PartidoSchema.pre('validate', function (next) {
    if (!this.id_jornada && !this.id_bracket) {
        return next(new Error('El partido debe pertenecer a una jornada o a un bracket de torneo'));
    }
    next();
});
// ------------------------------------------------------------
// Modelo
// ------------------------------------------------------------
exports.default = mongoose_1.default.model('Partido', PartidoSchema);
