/**
 * ============================================
 * CATÁLOGO DE PREGUNTAS DE SATISFACCIÓN
 * ============================================
 * Modelo escalable para gestionar las preguntas
 * de los formularios de bienestar psicológico
 * para árbitros post-partido.
 */

import { Document, Schema, model, Types } from 'mongoose';

// ============================================
// INTERFACES
// ============================================

export interface IOpcionRespuesta {
    valor: number;          // 1-5
    etiqueta: string;       // "Muy mal", "Mal", "Regular", "Bien", "Muy bien"
    emoji?: string;         // 😢, 😟, 😐, 🙂, 😊
}

export interface IPreguntaSatisfaccion extends Document {
    // Identificación
    codigo: string;                     // Ej: "EMO-001", "INC-001", "AMB-001"
    categoria: 'emocional' | 'incidentes' | 'ambiente' | 'desempeno' | 'apoyo' | 'general';
    
    // Contenido
    texto_pregunta: string;
    descripcion?: string;               // Contexto adicional para el árbitro
    
    // Configuración de respuestas
    tipo_respuesta: 'escala' | 'si_no' | 'texto' | 'multiple';
    opciones_respuesta?: IOpcionRespuesta[];
    permite_comentario: boolean;        // Si puede agregar texto adicional
    comentario_placeholder?: string;
    
    // Orden y visualización
    orden: number;
    es_obligatoria: boolean;
    
    // Condicionales (escalabilidad)
    mostrar_si?: {
        pregunta_codigo: string;
        condicion: 'igual' | 'mayor' | 'menor' | 'diferente';
        valor: number | string;
    };
    
    // Alertas automáticas
    genera_alerta: boolean;
    umbral_alerta?: number;             // Si respuesta <= umbral, genera alerta
    mensaje_alerta?: string;
    
    // Metadata
    activa: boolean;
    version: number;
    creado_por?: string;
    
    // Timestamps
    createdAt: Date;
    updatedAt: Date;
}

// ============================================
// SCHEMA
// ============================================

const OpcionRespuestaSchema = new Schema({
    valor: { type: Number, required: true },
    etiqueta: { type: String, required: true },
    emoji: { type: String }
}, { _id: false });

const PreguntaSatisfaccionSchema = new Schema<IPreguntaSatisfaccion>({
    codigo: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },
    categoria: {
        type: String,
        required: true,
        enum: ['emocional', 'incidentes', 'ambiente', 'desempeno', 'apoyo', 'general']
    },
    texto_pregunta: {
        type: String,
        required: true,
        trim: true
    },
    descripcion: {
        type: String,
        trim: true
    },
    tipo_respuesta: {
        type: String,
        required: true,
        enum: ['escala', 'si_no', 'texto', 'multiple'],
        default: 'escala'
    },
    opciones_respuesta: [OpcionRespuestaSchema],
    permite_comentario: {
        type: Boolean,
        default: false
    },
    comentario_placeholder: {
        type: String,
        default: 'Agrega un comentario (opcional)'
    },
    orden: {
        type: Number,
        required: true,
        default: 0
    },
    es_obligatoria: {
        type: Boolean,
        default: true
    },
    mostrar_si: {
        pregunta_codigo: String,
        condicion: {
            type: String,
            enum: ['igual', 'mayor', 'menor', 'diferente']
        },
        valor: Schema.Types.Mixed
    },
    genera_alerta: {
        type: Boolean,
        default: false
    },
    umbral_alerta: {
        type: Number,
        min: 1,
        max: 5
    },
    mensaje_alerta: String,
    activa: {
        type: Boolean,
        default: true
    },
    version: {
        type: Number,
        default: 1
    },
    creado_por: String
}, {
    timestamps: true,
    collection: 'catalogo_preguntas_satisfaccion'
});

// ============================================
// ÍNDICES
// ============================================

PreguntaSatisfaccionSchema.index({ categoria: 1, orden: 1 });
PreguntaSatisfaccionSchema.index({ activa: 1 });
PreguntaSatisfaccionSchema.index({ codigo: 1 }, { unique: true });

// ============================================
// EXPORT
// ============================================

export const CatalogoPreguntasSatisfaccion = model<IPreguntaSatisfaccion>(
    'CatalogoPreguntasSatisfaccion',
    PreguntaSatisfaccionSchema
);

export default CatalogoPreguntasSatisfaccion;
