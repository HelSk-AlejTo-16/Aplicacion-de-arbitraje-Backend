import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IEstadisticasLiga extends Document {
  _id: Types.ObjectId;
  id_liga: Types.ObjectId;
  id_equipo: Types.ObjectId;
  clave_organizacion: string; // Para facilitar las búsquedas como se hace actualmente en la API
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
}

const estadisticasLigaSchema = new Schema<IEstadisticasLiga>({
  id_liga: {
    type: Schema.Types.ObjectId,
    ref: 'Liga',
    required: true,
    index: true
  },
  id_equipo: {
    type: Schema.Types.ObjectId,
    ref: 'Equipo',
    required: true,
    index: true
  },
  clave_organizacion: {
    type: String,
    required: true,
    index: true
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
  }
}, {
  timestamps: true
});

// Índice compuesto para que un equipo solo tenga un documento de estadísticas por liga
estadisticasLigaSchema.index({ id_liga: 1, id_equipo: 1 }, { unique: true });

export default mongoose.model<IEstadisticasLiga>('EstadisticasLiga', estadisticasLigaSchema);
