import mongoose, { Document, Schema, Types } from 'mongoose';

interface INumeroOcupado {
  numero: number;
  id_jugador: Types.ObjectId;
  fecha_asignacion: Date;
  estado: 'activo' | 'inactivo' | 'retirado';
}

export interface IEquipo extends Document {
  _id: Types.ObjectId;
  clave_organizador: string;
  clave_entrenador: string;
  clave_organizacion: string;
  nombre_equipo: string;
  logo_equipo?: string;
  
  datos_equipo: {
    fecha_creacion: Date;
    lugar_residencia: {
      colonia?: string;
      municipio?: string;
      estado?: string;
    };
    numero_licencia?: string;
    nombre_franquicia?: string;
  };
  
  // Solo mantener referencia a los números, NO a los jugadores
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
    disciplina: {
      tarjetas_amarillas: number;
      tarjetas_rojas: number;
      tarjetas_azules: number;
      incidencias_publica: number;
    };
  };
  
  estado: 'activo' | 'inactivo' | 'suspendido';
}

const numeroOcupadoSchema = new Schema<INumeroOcupado>({
  numero: {
    type: Number,
    required: true
  },
  id_jugador: {
    type: Schema.Types.ObjectId,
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

const equipoSchema = new Schema<IEquipo>({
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

export default mongoose.model<IEquipo>('Equipo', equipoSchema);