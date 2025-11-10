// models/Usuario.ts
import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IUsuario extends Document {
  tipo: 'organizador' | 'participante' | 'entrenador' | 'arbitro';
  id_organizador: Types.ObjectId;
  datos_personales: {
    nombre: string;
    apellido_p: string;
    apellido_m: string;
    fecha_nacimiento: Date;
    curp: string;
    correo?: string;
    contraseña?: string;
    telefono?: string;
    sexo?: 'M' | 'F' | 'H';
    foto?: string;
    lugar_nacimiento?: string;
    lugar_residencia?: {
      cp?: string;
      calle?: string;
      colonia?: string;
      municipio: string;
      estado: string;
      pais: string;
    };
  };
  datos_especificos: any; // Aquí se guardan los datos específicos de cada tipo
  estado: 'activo' | 'inactivo' | 'suspendido';
  fecha_creacion: Date;
  fecha_actualizacion: Date;
  fecha_eliminacion?: Date;
}

const usuarioSchema = new Schema<IUsuario>({
  tipo: {
    type: String,
    enum: ['organizador', 'participante', 'entrenador', 'arbitro'],
    required: true
  },
  id_organizador: {
    type: Schema.Types.ObjectId,
    ref: 'Organizador',
    required: true
  },
  datos_personales: {
    nombre: { type: String, required: true },
    apellido_p: { type: String, required: true },
    apellido_m: { type: String, required: true },
    fecha_nacimiento: { type: Date, required: true },
    curp: { type: String, required: true, unique: true },
    correo: { type: String, lowercase: true },
    contraseña: { type: String },
    telefono: String,
    sexo: { type: String, enum: ['M', 'F', 'H'] },
    foto: String,
    lugar_nacimiento: String,
    lugar_residencia: {
      cp: String,
      calle: String,
      colonia: String,
      municipio: { type: String, required: true },
      estado: { type: String, required: true },
      pais: { type: String, default: 'México' }
    }
  },
  datos_especificos: {
    type: Schema.Types.Mixed, // Tipo Mixed para almacenar cualquier estructura
    required: true
  },
  estado: {
    type: String,
    enum: ['activo', 'inactivo', 'suspendido'],
    default: 'activo'
  },
  fecha_creacion: {
    type: Date,
    default: Date.now
  },
  fecha_actualizacion: {
    type: Date,
    default: Date.now
  },
  fecha_eliminacion: Date
}, {
  timestamps: true,
  collection: 'usuarios' // ¡TODOS en la MISMA colección!
});

export default mongoose.model<IUsuario>('Usuario', usuarioSchema);