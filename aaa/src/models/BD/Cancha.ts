// models/Cancha.ts
import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ICancha extends Document {
  _id: Types.ObjectId;
  id_complejo: mongoose.Types.ObjectId;
  numero_cancha: number; // Ej: Cancha 1, Cancha 2
  
  // Catálogo de Deporte y Material
  deporte: 'futbol_5' | 'futbol_7' | 'futbol_11' | 'rapido' | 'futsal';
  material: 'concreto' | 'pasto_sintetico' | 'pasto_natural' | 'duela' | 'tierra';
  
  caracteristicas: {
    medidas: string; // Ej: "20x40m"
    techada: boolean;
    iluminacion: boolean;
  };

  // Horarios de servicio disponibles (Catálogo de turnos)
  // Ejemplo: ["08:00 - 09:00", "09:00 - 10:00"]
  turnos_disponibles: {
    lunes: string[];
    martes: string[];
    miercoles: string[];
    jueves: string[];
    viernes: string[];
    sabado: string[];
    domingo: string[];
  };
  
  precio_por_turno: number;
  estado: 'activa' | 'inactiva' | 'mantenimiento';
}

const canchaSchema = new Schema<ICancha>({
  id_complejo: { type: Schema.Types.ObjectId, ref: 'Complejo', required: true },
  numero_cancha: { type: Number, required: true },
  
  deporte: { 
    type: String, 
    enum: ['futbol_5', 'futbol_7', 'futbol_11', 'rapido', 'futsal'],
    required: true 
  },
  material: { 
    type: String, 
    enum: ['concreto', 'pasto_sintetico', 'pasto_natural', 'duela', 'tierra'],
    required: true 
  },

  caracteristicas: {
    medidas: String,
    techada: { type: Boolean, default: false },
    iluminacion: { type: Boolean, default: true }
  },

  turnos_disponibles: {
    lunes: [String], martes: [String], miercoles: [String],
    jueves: [String], viernes: [String], sabado: [String], domingo: [String]
  },

  precio_por_turno: { type: Number, required: true },
  estado: { type: String, enum: ['activa', 'inactiva', 'mantenimiento'], default: 'activa' }
}, { timestamps: true });

export default mongoose.model<ICancha>('Cancha', canchaSchema);