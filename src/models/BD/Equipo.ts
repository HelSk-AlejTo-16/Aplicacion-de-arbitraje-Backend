import mongoose, { Document, Schema, Types } from 'mongoose';

interface IJugadorEquipo { //Relación 1:1;
  id_jugador: Types.ObjectId;
  fecha_inscripcion: Date;
  posicion_principal: string;
  posiciones_secundarias: string[];
  numero_camiseta: number;
  estado: 'activo' | 'inactivo' | 'lesionado' | 'suspendido';
  fecha_asignacion_numero: Date;
  historial_numeros: number[];
}

interface INumeroOcupado {
  numero: number;
  id_jugador: Types.ObjectId;
}

export interface IEquipo extends Document {
  clave_organizador: string;    // Clave del Organizador (empresa)
  clave_entrenador: string;     // Clave del Entrenador
  clave_organizacion: string;   // Clave única del Equipo (EQP-XXX-YYYY)
  nombre_equipo: string;
  logo_equipo?: string;
  datos_equipo: {
    fecha_creacion: Date;
    lugar_residencia: {
      colonia?: string;
      municipio?: string;
      estado?: string;
    };
    numero_licencia?: string; //Extencible para políticas.
    nombre_franquicia?: string;

    datos_contrato: {

    };
  };
  jugadores: IJugadorEquipo[];
  numeros_camiseta: {
    disponibles: number[];
    ocupados: INumeroOcupado[];
    numeros_retirados: number[];
  };
  estadisticas: {
    partidos_jugados: number;
    partidos_ganados: number;
    partidos_empatados: number;
    partidos_perdidos: number;
    goles_favor: number;
    goles_contra: number;
    puntos: number;
  };
  estado: 'activo' | 'inactivo' | 'suspendido';
}

const jugadorEquipoSchema = new Schema<IJugadorEquipo>({
  id_jugador: {
    type: Schema.Types.ObjectId,
    ref: 'Participante',
    required: true
  },
  fecha_inscripcion: {
    type: Date,
    default: Date.now
  },
  posicion_principal: {
    type: String,
    required: true
  },
  posiciones_secundarias: [String],
  numero_camiseta: {
    type: Number,
    required: true,
    min: 1,
    max: 99
  },
  estado: {
    type: String,
    enum: ['activo', 'inactivo', 'lesionado', 'suspendido'],
    default: 'activo'
  },
  fecha_asignacion_numero: {
    type: Date,
    default: Date.now
  },
  historial_numeros: [Number]
});

const numeroOcupadoSchema = new Schema<INumeroOcupado>({
  numero: {
    type: Number,
    required: true
  },
  id_jugador: {
    type: Schema.Types.ObjectId,
    ref: 'Participante',
    required: true
  }
});

const equipoSchema = new Schema<IEquipo>({
  clave_organizador: {
    type: String,
    required: true,
    index: true  // Índice para búsquedas rápidas por organizador
  },
  clave_entrenador: {
    type: String,
    required: true,
    index: true  // Índice para búsquedas rápidas por entrenador
  },
  clave_organizacion: {
    type: String,
    required: true,
    unique: true,  // Clave única del equipo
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
    numero_licencia: { //checar.
      type: String,
      required: false
    },

    nombre_franquicia: { //checar
      type: String,
      required: false
    }
  },
  jugadores: [jugadorEquipoSchema],
  numeros_camiseta: {
    disponibles: [Number],
    ocupados: [numeroOcupadoSchema],
    numeros_retirados: [Number]
  },
  estadisticas: {
    partidos_jugados: { type: Number, default: 0 },
    partidos_ganados: { type: Number, default: 0 },
    partidos_empatados: { type: Number, default: 0 },
    partidos_perdidos: { type: Number, default: 0 },
    goles_favor: { type: Number, default: 0 },
    goles_contra: { type: Number, default: 0 },
    puntos: { type: Number, default: 0 },  //Cambiar a jornada.
    disciplina:{
      tarjetas_amarillas:{ type:Number, default: 0},
      tarjetas_rojas:{ type:Number, default: 0},
      tarjetas_azules:{ type:Number, default: 0},
      incidencias_publica:{ type:Number, default: 0}, // no lo sé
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
equipoSchema.index({ 'jugadores.id_jugador': 1 }, { unique: true, sparse: true }); //relación 1:1

export default mongoose.model<IEquipo>('Equipo', equipoSchema);