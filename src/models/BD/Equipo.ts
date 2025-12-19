import { Document, Schema, model } from 'mongoose';

export interface IEquipo extends Document {
  clave_organizador: string;
  clave_entrenador: string;
  clave_organizacion: string;

  nombre_equipo: string;
  logo_equipo?: string;

  datos_equipo: {
    fecha_creacion: Date;
    lugar_residencia?: {
      colonia?: string;
      municipio?: string;
      estado?: string;
    };
    numero_licencia?: string;
  };

  numeros_camiseta: {
    disponibles: number[];
    retirados: number[];
  };

  estado: 'activo' | 'inactivo' | 'suspendido';
}

const equipoSchema = new Schema<IEquipo>({
  clave_organizador: { type: String, required: true, index: true },
  clave_entrenador: { type: String, required: true, index: true },
  clave_organizacion: { type: String, required: true, unique: true },

  nombre_equipo: { type: String, required: true },
  logo_equipo: String,

  datos_equipo: {
    fecha_creacion: { type: Date, required: true },
    lugar_residencia: {
      colonia: String,
      municipio: String,
      estado: String
    },
    numero_licencia: String
  },

  numeros_camiseta: {
    disponibles: [Number],
    retirados: [Number]
  },

  estado: {
    type: String,
    enum: ['activo', 'inactivo', 'suspendido'],
    default: 'activo'
  }
}, { timestamps: true });

export default model<IEquipo>('Equipo', equipoSchema);
