import { Document, Schema, model, Types } from 'mongoose';

export interface IJugadorEquipo extends Document {
  id_jugador: Types.ObjectId;
  id_equipo: Types.ObjectId;

  fecha_inscripcion: Date;
  fecha_baja?: Date;

  estado: 'activo' | 'lesionado' | 'suspendido' | 'inactivo';

  configuracion: {
    posicion_principal: string;
    posiciones_secundarias?: string[];
    numero_camiseta: number;
    pie_dominante: 'derecho' | 'izquierdo' | 'ambidiestro';
  };

  estadisticas: {
    partidos_jugados: number;
    goles: number;
    asistencias: number;
    faltas: number;
    tarjetas_amarillas: number;
    tarjetas_rojas: number;
    minutos_jugados: number;
  };

  historial_numeros: {
    numero: number;
    temporada: string;
    fecha_asignacion: Date;
    fecha_cambio?: Date;
  }[];
}

const jugadorEquipoSchema = new Schema<IJugadorEquipo>({
  id_jugador: {
    type: Schema.Types.ObjectId,
    ref: 'Participante',
    required: true,
    index: true
  },

  id_equipo: {
    type: Schema.Types.ObjectId,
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

export default model<IJugadorEquipo>('JugadorEquipo', jugadorEquipoSchema);
