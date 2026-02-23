// models/BD/Liga.ts
import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IConfiguracionTorneo {
  formato: 'eliminatorio_simple' | 'eliminatorio_doble' | 'grupos_eliminatoria';
  tiene_tercer_lugar: boolean;
  equipos_por_grupo?: number;
  clasificados_por_grupo?: number;
}

export interface ILiga extends Document {
  _id: Types.ObjectId;
  id_organizador: string;
  nombre_liga: string;
  temporada: string;
  ubicacion: {
    tipo: 'Municipal' | 'Estatal' | 'Pais';
    municipio?: string;
    estado?: string;
  };
  fechas: {
    inicio: Date;
    termino: Date;
    inscripcion_inicio?: Date;
    inscripcion_termino?: Date;
  };
  configuracion: {
    puntos_por_victoria: number;
    puntos_por_empate: number;
    puntos_por_derrota: number;
    duracion_partido_minutos: number;
    reglamento_especial?: string;
  };
  estado: 'activa' | 'inactiva' | 'finalizada' | 'en_progreso';
  equipos_inscritos?: string[];
  categorias_permitidas: Types.ObjectId[];
  arbitros_inscritos: string[];
  canchas_previstas: mongoose.Types.ObjectId[];
  tipo_calendario: 'fin_de_semana' | 'entre_semana' | 'mixto';

  tipo_competencia: 'liga' | 'torneo' | 'copa';
  configuracion_torneo?: IConfiguracionTorneo;
}

const ligaSchema = new Schema<ILiga>({
  id_organizador: { type: String, required: true },
  nombre_liga: { type: String, required: true },
  temporada: { type: String, required: true },

  ubicacion: {
    tipo: { type: String, enum: ['Municipal', 'Estatal', 'Pais'], required: true },
    municipio: String,
    estado: String,
  },

  fechas: {
    inicio: { type: Date, required: true },
    termino: { type: Date, required: true },
    inscripcion_inicio: Date,
    inscripcion_termino: Date,
  },

  configuracion: {
    puntos_por_victoria: { type: Number, default: 3 },
    puntos_por_empate: { type: Number, default: 1 },
    puntos_por_derrota: { type: Number, default: 0 },
    duracion_partido_minutos: { type: Number, default: 60 },
    reglamento_especial: String,
  },

  categorias_permitidas: [{ type: Schema.Types.ObjectId, ref: 'categorias', required: true }],
  tipo_calendario: {
    type: String,
    enum: ['fin_de_semana', 'entre_semana', 'mixto'],
    default: 'fin_de_semana',
  },
  arbitros_inscritos: [{ type: String }],
  canchas_previstas: [{ type: Schema.Types.ObjectId, ref: 'canchas' }],
  estado: {
    type: String,
    enum: ['activa', 'inactiva', 'finalizada', 'en_progreso'],
    default: 'activa',
  },
  equipos_inscritos: [{ type: String, require: false }],

  // ✅ NUEVO
  tipo_competencia: {
    type: String,
    enum: ['liga', 'torneo', 'copa'],
    default: 'liga',
  },
  configuracion_torneo: {
    formato: {
      type: String,
      enum: ['eliminatorio_simple', 'eliminatorio_doble', 'grupos_eliminatoria'],
    },
    tiene_tercer_lugar: { type: Boolean, default: false },
    equipos_por_grupo: Number,
    clasificados_por_grupo: Number,
  },

}, { timestamps: true });

export default mongoose.model<ILiga>('Liga', ligaSchema);