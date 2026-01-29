// models/catalogos/CatalogoTarjeta.ts
import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ICatalogoTarjeta extends Document {
  _id: Types.ObjectId;
  codigo: string;
  nombre: string;
  descripcion: string;
  tipo_tarjeta: 'amarilla' | 'roja' | 'ambas';  // Qué tarjeta aplica
  categoria: 'conducta' | 'juego' | 'tecnica' | 'otra';
  aplica_a: 'jugador' | 'entrenador' | 'ambos';
  activo: boolean;
  orden: number;
}

const catalogoTarjetaSchema = new Schema<ICatalogoTarjeta>({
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
  tipo_tarjeta: {
    type: String,
    enum: ['amarilla', 'roja', 'ambas'],
    required: true
  },
  categoria: {
    type: String,
    enum: ['conducta', 'juego', 'tecnica', 'otra'],
    default: 'conducta'
  },
  aplica_a: {
    type: String,
    enum: ['jugador', 'entrenador', 'ambos'],
    default: 'jugador'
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
  collection: 'catalogo_tarjetas'
});

// Índices
catalogoTarjetaSchema.index({ codigo: 1 }, { unique: true });
catalogoTarjetaSchema.index({ activo: 1, tipo_tarjeta: 1 });
catalogoTarjetaSchema.index({ aplica_a: 1 });

export default mongoose.model<ICatalogoTarjeta>('CatalogoTarjeta', catalogoTarjetaSchema);