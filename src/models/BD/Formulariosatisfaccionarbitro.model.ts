/**
 * ============================================
 * RESPUESTAS DE SATISFACCIÓN DEL ÁRBITRO
 * ============================================
 * Almacena las respuestas de cada árbitro
 * por partido, con métricas calculadas.
 */

import { Document, Schema, model, Types } from 'mongoose';

// ============================================
// INTERFACES
// ============================================

export interface IRespuestaIndividual {
    pregunta_codigo: string;
    pregunta_texto: string;              // Snapshot del texto al momento
    categoria: string;
    valor: number | string | boolean;
    comentario?: string;
    respondida_en: Date;
}

export interface IMetricasFormulario {
    promedio_general: number;
    promedio_emocional: number;
    promedio_incidentes: number;
    promedio_ambiente: number;
    promedio_desempeno: number;
    promedio_apoyo: number;
    total_preguntas: number;
    preguntas_respondidas: number;
    tiempo_completado_segundos: number;
    alertas_generadas: string[];         // Códigos de preguntas que generaron alerta
}

export interface IFormularioSatisfaccionArbitro extends Document {
    // Referencias
    id_partido: Types.ObjectId;
    id_arbitro: Types.ObjectId;
    id_liga?: Types.ObjectId;
    
    // Contexto del partido
    contexto_partido: {
        codigo_partido: string;
        equipos: {
            local: string;
            visitante: string;
        };
        resultado: {
            goles_local: number;
            goles_visitante: number;
        };
        fecha_partido: Date;
        rol_arbitro: 'principal' | 'asistente' | 'cuarto_arbitro';
    };
    
    // Respuestas
    respuestas: IRespuestaIndividual[];
    
    // Métricas calculadas
    metricas: IMetricasFormulario;
    
    // Estado del formulario
    estado: 'pendiente' | 'en_progreso' | 'completado' | 'expirado';
    
    // Seguimiento
    requiere_seguimiento: boolean;
    notas_seguimiento?: string;
    seguimiento_realizado?: boolean;
    fecha_seguimiento?: Date;
    
    // Timestamps
    iniciado_en?: Date;
    completado_en?: Date;
    expira_en: Date;                     // 48 horas después del partido
    
    // Metadata
    version_formulario: number;
    dispositivo?: string;
    
    createdAt: Date;
    updatedAt: Date;
}

// ============================================
// SCHEMA
// ============================================

const RespuestaIndividualSchema = new Schema({
    pregunta_codigo: { type: String, required: true },
    pregunta_texto: { type: String, required: true },
    categoria: { type: String, required: true },
    valor: { type: Schema.Types.Mixed, required: true },
    comentario: String,
    respondida_en: { type: Date, default: Date.now }
}, { _id: false });

const MetricasFormularioSchema = new Schema({
    promedio_general: { type: Number, default: 0 },
    promedio_emocional: { type: Number, default: 0 },
    promedio_incidentes: { type: Number, default: 0 },
    promedio_ambiente: { type: Number, default: 0 },
    promedio_desempeno: { type: Number, default: 0 },
    promedio_apoyo: { type: Number, default: 0 },
    total_preguntas: { type: Number, default: 0 },
    preguntas_respondidas: { type: Number, default: 0 },
    tiempo_completado_segundos: { type: Number, default: 0 },
    alertas_generadas: [String]
}, { _id: false });

const FormularioSatisfaccionArbitroSchema = new Schema<IFormularioSatisfaccionArbitro>({
    id_partido: {
        type: Schema.Types.ObjectId,
        ref: 'Partido',
        required: true
    },
    id_arbitro: {
        type: Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    id_liga: {
        type: Schema.Types.ObjectId,
        ref: 'Liga'
    },
    contexto_partido: {
        codigo_partido: String,
        equipos: {
            local: String,
            visitante: String
        },
        resultado: {
            goles_local: { type: Number, default: 0 },
            goles_visitante: { type: Number, default: 0 }
        },
        fecha_partido: Date,
        rol_arbitro: {
            type: String,
            enum: ['principal', 'asistente', 'cuarto_arbitro'],
            default: 'principal'
        }
    },
    respuestas: [RespuestaIndividualSchema],
    metricas: {
        type: MetricasFormularioSchema,
        default: () => ({})
    },
    estado: {
        type: String,
        enum: ['pendiente', 'en_progreso', 'completado', 'expirado'],
        default: 'pendiente'
    },
    requiere_seguimiento: {
        type: Boolean,
        default: false
    },
    notas_seguimiento: String,
    seguimiento_realizado: {
        type: Boolean,
        default: false
    },
    fecha_seguimiento: Date,
    iniciado_en: Date,
    completado_en: Date,
    expira_en: {
        type: Date,
        required: true
    },
    version_formulario: {
        type: Number,
        default: 1
    },
    dispositivo: String
}, {
    timestamps: true,
    collection: 'formularios_satisfaccion_arbitro'
});

// ============================================
// ÍNDICES
// ============================================

FormularioSatisfaccionArbitroSchema.index({ id_partido: 1, id_arbitro: 1 }, { unique: true });
FormularioSatisfaccionArbitroSchema.index({ id_arbitro: 1, estado: 1 });
FormularioSatisfaccionArbitroSchema.index({ estado: 1, expira_en: 1 });
FormularioSatisfaccionArbitroSchema.index({ requiere_seguimiento: 1, seguimiento_realizado: 1 });
FormularioSatisfaccionArbitroSchema.index({ 'metricas.promedio_general': 1 });
FormularioSatisfaccionArbitroSchema.index({ completado_en: -1 });

// ============================================
// MÉTODOS VIRTUALES
// ============================================

FormularioSatisfaccionArbitroSchema.virtual('esta_expirado').get(function() {
    return new Date() > this.expira_en && this.estado !== 'completado';
});

FormularioSatisfaccionArbitroSchema.virtual('porcentaje_completado').get(function() {
    if (this.metricas.total_preguntas === 0) return 0;
    return Math.round((this.metricas.preguntas_respondidas / this.metricas.total_preguntas) * 100);
});

// ============================================
// EXPORT
// ============================================

export const FormularioSatisfaccionArbitro = model<IFormularioSatisfaccionArbitro>(
    'FormularioSatisfaccionArbitro',
    FormularioSatisfaccionArbitroSchema
);

export default FormularioSatisfaccionArbitro;
