// models/Usuario.ts
import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IUsuario extends Document {
  _id: Types.ObjectId;
  tipo: 'organizador' | 'participante' | 'entrenador' | 'arbitro' | 'observador';
  clave_organizacion: string;
  id_usuario: string;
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
    lugar_nacimiento: string;
    lugar_residencia?: {
      cp?: string;
      calle?: string;
      colonia?: string;
      municipio: string;
      estado: string;
      pais: string;
    };
  };
  configuracion: {
    notificaciones_email: boolean;
    tema_oscuro: boolean;
    idioma: string;
  };
  configuracion_seguridad: {
    debe_cambiar_contraseña: boolean;
    ultima_actualizacion_pass: Date;
  };
  datos_especificos: any;
  estado: 'activo' | 'inactivo' | 'suspendido';
  fecha_creacion: Date;
  fecha_actualizacion: Date;
  fecha_eliminacion?: Date;
}

//Subdocumento de calificación.


const usuarioSchema = new Schema<IUsuario>({
  tipo: {
    type: String,
    enum: ['organizador', 'participante', 'entrenador', 'arbitro', 'observador'],
    required: true
  },
  clave_organizacion: {
    type: String,
    required: true
  },
  id_usuario: {
    type: String,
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
  configuracion: {
    notificaciones_email: { type: Boolean, default: true },
    tema_oscuro: { type: Boolean, default: false },
    idioma: { type: String, default: 'es' }
  },

  datos_especificos: {
    type: Schema.Types.Mixed,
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
  configuracion_seguridad: {
    debe_cambiar_contraseña: {
      type: Boolean,
      default: true
    },
    ultima_actualizacion_pass:{
      type: Date
    }
  },
  fecha_eliminacion: Date
}, {
  timestamps: true,
  collection: 'usuarios'
});

export default mongoose.model<IUsuario>('Usuario', usuarioSchema);