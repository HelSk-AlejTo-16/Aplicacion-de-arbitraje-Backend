// models/catalogos/CatalogoFalta.ts
import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ICatalogoFalta extends Document {
  _id: Types.ObjectId;
  codigo: string;
  nombre: string;
  descripcion: string;
  gravedad: 'leve' | 'moderada' | 'grave';
  requiere_tarjeta: boolean;          // Si normalmente amerita tarjeta
  tarjeta_sugerida?: 'amarilla' | 'roja' | 'ninguna';
  activo: boolean;
  orden: number;
}

const catalogoFaltaSchema = new Schema<ICatalogoFalta>({
  codigo: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  nombre: {
    type: String,
    required: true,
    trim: true
  },
  descripcion: {
    type: String,
    required: true,
    trim: true
  },
  gravedad: {
    type: String,
    enum: ['leve', 'moderada', 'grave'],
    default: 'leve'
  },
  requiere_tarjeta: {
    type: Boolean,
    default: false
  },
  tarjeta_sugerida: {
    type: String,
    enum: ['amarilla', 'roja', 'ninguna'],
    default: 'ninguna'
  },
  activo: {
    type: Boolean,
    default: true
  },
  orden: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  collection: 'catalogo_faltas'
});

// Índices
catalogoFaltaSchema.index({ codigo: 1 }, { unique: true });
catalogoFaltaSchema.index({ activo: 1, orden: 1 });
catalogoFaltaSchema.index({ gravedad: 1 });

export default mongoose.model<ICatalogoFalta>('CatalogoFalta', catalogoFaltaSchema);