// models/Partido.ts
import mongoose, { Document, Schema, Types } from 'mongoose';
import { StringifyOptions } from 'querystring';

// ------------------------------------------------------------
// Interfaces
// ------------------------------------------------------------

interface IJugadorPartido {
  id_jugador: Types.ObjectId;
  nombre_completo: string;
  numero_camiseta: number;
  posicion: string;
  es_titular: boolean;
  capitán: boolean;
  estadisticas: {
    goles: number;
    asistencias: number;
    minutos_jugados: number;
  };
}

interface IEventoPartido {
  tipo: 'gol' | 'tarjeta_amarilla' | 'tarjeta_roja' | 'cambio' | 'falta' | 'tiro' | 'penal' | 'incidencia' | 'incidente_disciplinario' | 'otro' | 'lesion';
  minuto: number;
  hora: string;
  equipo: 'local' | 'visitante';
  jugador: {
    id_jugador: Types.ObjectId;
    nombre: string;
    numero: number | 0;
  };
  datos_adicionales?: {
    // Para goles
    asistencia_jugador_id?: Types.ObjectId;
    asistencia_jugador_nombre?: string;
    es_penal?: boolean;
    es_autogol?: boolean;
    descripcion_gol?: string;

    // Para tarjetas
    tarjeta_tipo?: 'amonestacion' | 'expulsion';
    motivo_tarjeta?: string;
    motivo_tarjeta_nombre?: string;
    arbitro_id?: Types.ObjectId;
    consecuencia?: string;
    es_entrenador?: boolean;
    derivada_de_falta?: string;

    // Para cambios
    jugador_entrante_id?: Types.ObjectId;
    jugador_entrante_nombre?: string;
    jugador_entrante_numero?: number;

    // Para faltas
    tipo_falta?: string;
    tipo_falta_nombre?: string;
    gravedad?: 'leve' | 'moderada' | 'grave';
    jugador_afectado_id?: Types.ObjectId;
    jugador_afectado_nombre?: string;
    jugador_afectado_numero?: number;

    // Para tiros
    es_a_gol?: boolean;

    // Para incidentes disciplinarios
    codigo_incidente?: string;
    nombre_incidente?: string;

    // Genérico
    descripcion?: string;

    //Para lesiones
    gravedad_lesion?: 'leve' | 'moderada' | 'grave';
    zonas_lesion?: string[];        // ['rodilla', 'tobillo', ...]
    como_ocurrio?: 'contacto' | 'sin_contacto' | 'golpe' | 'caida' | 'otro';
    requiere_sustitucion?: boolean;
  };
}

interface IEquipoPartido {
  id_equipo: Types.ObjectId;
  nombre: string;
  alineacion_titular: IJugadorPartido[];
  suplentes: IJugadorPartido[];
}

interface ISancionPosterior {
  id_jugador: Types.ObjectId;
  nombre: string;
  sancion: string;
  motivo: string;
  partidos_suspendidos: number;
  fecha_inicio_suspension: Date;
  fecha_fin_suspension: Date;
}

export interface IPartido extends Document {
  _id: Types.ObjectId;
  // Identificación única
  codigo_unico: string;

  // Relaciones
  id_jornada?: Types.ObjectId;   // opcional → liga normal
  id_bracket?: Types.ObjectId;   // opcional → torneo
  id_liga: Types.ObjectId;
  // id_categoria: Types.ObjectId;
  id_categoria: string;
  // Equipos participantes
  equipos: {
    local: IEquipoPartido;
    visitante: IEquipoPartido;
  };

  // Eventos del partido (single source of truth)
  eventos: IEventoPartido[];

  // Resultado
  resultado: {
    goles_local: number;
    goles_visitante: number;
  };

  // Arbitraje
  arbitraje: {
    id_arbitro_principal: Types.ObjectId;
    arbitros_asistentes: Types.ObjectId[];
    observaciones?: string;
    incidencias_arbitrales?: Array<{
      minuto: number;
      descripcion: string;
      accion_tomada: string;
    }>;
  };

  // Cancha
  cancha: {
    id_cancha: Types.ObjectId;
    nombre: string;
    direccion: string;
    condiciones?: string;
    observaciones?: string;
  };

  // Horarios
  horarios: {
    programado: {
      fecha: Date;
      hora_inicio: string;
      hora_termino: string;
    };
    real?: {
      hora_inicio?: string;
      hora_termino?: string;
      duracion_real?: number;
      motivo_retraso?: string;
      tiempo_adicional?: number;
    };
  };

  // Sanciones posteriores (decididas después del partido)
  sanciones_posteriores?: ISancionPosterior[];

  // Condiciones climáticas (opcional)
  condiciones_climaticas?: {
    temperatura?: number;
    clima?: string;
    humedad?: number;
    viento?: string;
  };

  // Estado y control
  estado: 'programado' | 'en_juego' | 'finalizado' | 'cancelado' | 'suspendido';
  acta_cerrada: boolean;

  // Firmas digitales/confirmaciones
  confirmaciones: {
    arbitro_principal: boolean;
    capitan_local: boolean;
    capitan_visitante: boolean;
    delegado_local?: boolean;
    delegado_visitante?: boolean;
  };

  // Metadatos adicionales
  metadata?: {
    version_acta?: number;
    hash_validacion?: string;
    dispositivo_registro?: string;
    ip_registro?: string;
  };
}

// ------------------------------------------------------------
// Schemas
// ------------------------------------------------------------

const JugadorPartidoSchema = new Schema<IJugadorPartido>({
  id_jugador: {
    type: Schema.Types.ObjectId,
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

const EventoPartidoSchema = new Schema<IEventoPartido>({
  tipo: {
    type: String,
    required: true,
    enum: ['gol', 'tarjeta_amarilla', 'tarjeta_roja', 'cambio', 'falta', 'tiro', 'penal', 'incidencia', 'incidente_disciplinario', 'lesion', 'otro']
  },
  minuto: {
    type: Number,
    required: true,
    min: 0,
    max: 130
  },
  hora: {
    type: String,
    required: true,
    match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
  },
  equipo: {
    type: String,
    required: true,
    enum: ['local', 'visitante']
  },
  jugador: {
    id_jugador: {
      type: Schema.Types.ObjectId,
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
    type: Schema.Types.Mixed,
    default: {}
  }
}, { _id: false });

const EquipoPartidoSchema = new Schema<IEquipoPartido>({
  id_equipo: {
    type: Schema.Types.ObjectId,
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

const SancionPosteriorSchema = new Schema<ISancionPosterior>({
  id_jugador: {
    type: Schema.Types.ObjectId,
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

const PartidoSchema = new Schema<IPartido>({
  codigo_unico: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    index: true
  },

  id_jornada: {
    type: Schema.Types.ObjectId,
    ref: 'Jornada',
    required: false,
    index: true
  },

  id_bracket: {
    type: Schema.Types.ObjectId,
    ref: 'BracketTorneo',
    required: false,
    index: true
  },

  id_liga: {
    type: Schema.Types.ObjectId,
    ref: 'Liga',
    required: true,
    index: true
  },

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
        type: Schema.Types.ObjectId,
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
        type: Schema.Types.ObjectId,
        ref: 'Usuario'
      },
      asistencia_nombre: String
    }]
  },

  arbitraje: {
    id_arbitro_principal: {
      type: Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true
    },
    arbitros_asistentes: [{
      type: Schema.Types.ObjectId,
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
      type: Schema.Types.ObjectId,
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
        match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-00]$/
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

export default mongoose.model<IPartido>('Partido', PartidoSchema);