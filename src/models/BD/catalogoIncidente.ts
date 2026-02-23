// models/BD/catalogos/catalogoIncidente.ts
import mongoose, { Document, Schema } from 'mongoose';

export interface ICatalogoIncidente extends Document {
  codigo: string;
  nombre: string;
  descripcion?: string;
  categoria?: string;
  aplica_a: 'jugador' | 'entrenador' | 'ambos';
  partidos_suspendidos: number;
  consecuencia: string;
  orden?: number;
  activo: boolean;
}

const CatalogoIncidenteSchema = new Schema<ICatalogoIncidente>({
  codigo: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    index: true
  },
  nombre: {
    type: String,
    required: true,
    trim: true
  },
  descripcion: {
    type: String,
    trim: true
  },
  categoria: {
    type: String,
    trim: true
  },
  aplica_a: {
    type: String,
    enum: ['jugador', 'entrenador', 'ambos'],
    default: 'ambos'
  },
  partidos_suspendidos: {
    type: Number,
    required: true,
    min: 0,
    default: 1
  },
  consecuencia: {
    type: String,
    required: true,
    trim: true
  },
  orden: {
    type: Number,
    default: 0
  },
  activo: {
    type: Boolean,
    default: true,
    index: true
  }
}, {
  timestamps: true,
  collection: 'catalogo_incidentes'
});

export default mongoose.model<ICatalogoIncidente>('CatalogoIncidente', CatalogoIncidenteSchema);