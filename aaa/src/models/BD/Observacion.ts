// models/Observacion.ts
import mongoose, { Document, Schema, Types } from 'mongoose';

// Interfaces para sub-documentos (para mantener el código limpio)

interface IEvaluacionArbitraje {
  id_arbitro: Types.ObjectId;
  calificacion: number; // Escala 1-10
  control_partido: string; // 'excelente', 'bueno', 'regular', 'malo', 'perdio_control'
  condicion_fisica: string; // 'apta', 'inapta'
  uso_tarjetas: string; // 'adecuado', 'excesivo', 'insuficiente'
  observaciones_texto: string;
}

interface IEvaluacionEquipo {
  id_equipo: Types.ObjectId;
  comportamiento_jugadores: number; // 1-10
  comportamiento_cuerpo_tecnico: number; // 1-10
  fair_play: boolean;
  uniformes_correctos: boolean;
  retrasos_provocados: boolean;
  observaciones_texto: string;
}

interface IEvaluacionEntrenador {
  nombre_entrenador?: string; // O id_participante si lo tienes referenciado
  area_tecnica: string; // 'respetuoso', 'protesta_constante', 'agresivo'
  vestimenta: string; // 'formal', 'deportiva', 'inadecuada'
  conducta: number; // 1-10
  observaciones_texto: string;
}

interface IEvaluacionPublico {
  comportamiento_local: number; // 1-10
  comportamiento_visitante: number; // 1-10
  incidentes_seguridad: boolean;
  lanzamiento_objetos: boolean;
  invasiones_cancha: boolean;
  canticos_ofensivos: boolean;
  aforo_aproximado: number;
  detalles_incidentes?: string;
}

interface IInstalaciones {
  estado_cancha: number; // 1-10
  iluminacion: string; // 'excelente', 'buena', 'deficiente', 'nula'
  vestuarios: string; // 'limpios', 'sucios', 'sin_agua'
  seguridad_presente: boolean;
}

// Interfaz Principal
export interface IObservacion extends Document {
  id_partido: Types.ObjectId;
  id_observador: Types.ObjectId; // Usuario que crea el reporte
  fecha_reporte: Date;
  
  // Secciones separadas lógicamente
  general: {
    nivel_partido: string; // 'muy_bueno', 'bueno', 'regular', 'malo'
    intensidad: string; // 'alta', 'media', 'baja'
    resumen_global: string;
  };
  
  arbitraje: IEvaluacionArbitraje;
  
  equipo_local: {
    evaluacion: IEvaluacionEquipo;
    entrenador: IEvaluacionEntrenador;
  };
  
  equipo_visitante: {
    evaluacion: IEvaluacionEquipo;
    entrenador: IEvaluacionEntrenador;
  };
  
  publico: IEvaluacionPublico;
  
  instalaciones: IInstalaciones;
  
  multimedia?: string[]; // URLs de fotos/videos de evidencia
  
  estado_reporte: 'borrador' | 'enviado' | 'revisado';
}

// --- SCHEMAS ---

const evaluacionArbitrajeSchema = new Schema({
  id_arbitro: { type: Schema.Types.ObjectId, ref: 'Arbitro', required: true },
  calificacion: { type: Number, min: 1, max: 10, required: true },
  control_partido: { type: String, enum: ['excelente', 'bueno', 'regular', 'malo', 'perdio_control'] },
  condicion_fisica: { type: String, enum: ['apta', 'inapta'] },
  uso_tarjetas: { type: String, enum: ['adecuado', 'excesivo', 'insuficiente'] },
  observaciones_texto: String
}, { _id: false });

const evaluacionEntrenadorSchema = new Schema({
  nombre_entrenador: String,
  area_tecnica: { type: String, enum: ['respetuoso', 'protesta_constante', 'agresivo'] },
  vestimenta: { type: String, enum: ['formal', 'deportiva', 'inadecuada'] },
  conducta: { type: Number, min: 1, max: 10 },
  observaciones_texto: String
}, { _id: false });

const evaluacionEquipoSchema = new Schema({
  id_equipo: { type: Schema.Types.ObjectId, ref: 'Equipo', required: true },
  comportamiento_jugadores: { type: Number, min: 1, max: 10 },
  comportamiento_cuerpo_tecnico: { type: Number, min: 1, max: 10 },
  fair_play: { type: Boolean, default: true },
  uniformes_correctos: { type: Boolean, default: true },
  retrasos_provocados: { type: Boolean, default: false },
  observaciones_texto: String
}, { _id: false });

const evaluacionPublicoSchema = new Schema({
  comportamiento_local: { type: Number, min: 1, max: 10 },
  comportamiento_visitante: { type: Number, min: 1, max: 10 },
  incidentes_seguridad: { type: Boolean, default: false },
  lanzamiento_objetos: { type: Boolean, default: false },
  invasiones_cancha: { type: Boolean, default: false },
  canticos_ofensivos: { type: Boolean, default: false },
  aforo_aproximado: Number,
  detalles_incidentes: String
}, { _id: false });

const instalacionesSchema = new Schema({
  estado_cancha: { type: Number, min: 1, max: 10 },
  iluminacion: String,
  vestuarios: String,
  seguridad_presente: { type: Boolean, default: false }
}, { _id: false });

// Schema Principal
const observacionSchema = new Schema<IObservacion>({
  id_partido: { 
    type: Schema.Types.ObjectId, 
    ref: 'Partido', 
    required: true,
    index: true // Importante para buscar reportes por partido
  },
  id_observador: { 
    type: Schema.Types.ObjectId, 
    ref: 'Usuario', // O 'Observador' según tu auth
    required: true 
  },
  fecha_reporte: { type: Date, default: Date.now },

  general: {
    nivel_partido: String,
    intensidad: String,
    resumen_global: { type: String, required: true }
  },

  arbitraje: evaluacionArbitrajeSchema,

  equipo_local: {
    evaluacion: evaluacionEquipoSchema,
    entrenador: evaluacionEntrenadorSchema
  },

  equipo_visitante: {
    evaluacion: evaluacionEquipoSchema,
    entrenador: evaluacionEntrenadorSchema
  },

  publico: evaluacionPublicoSchema,
  
  instalaciones: instalacionesSchema,

  multimedia: [String], // Array de URLs

  estado_reporte: {
    type: String,
    enum: ['borrador', 'enviado', 'revisado'],
    default: 'borrador'
  }
}, {
  timestamps: true
});

// Índice compuesto único: Un observador solo puede hacer un reporte por partido (opcional)
observacionSchema.index({ id_partido: 1, id_observador: 1 }, { unique: true });

export default mongoose.model<IObservacion>('Observacion', observacionSchema);