"use strict";
/**
 * ============================================
 * RESPUESTAS DE SATISFACCIÓN DEL ÁRBITRO
 * ============================================
 * Almacena las respuestas de cada árbitro
 * por partido, con métricas calculadas.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormularioSatisfaccionArbitro = void 0;
const mongoose_1 = require("mongoose");
// ============================================
// SCHEMA
// ============================================
const RespuestaIndividualSchema = new mongoose_1.Schema({
    pregunta_codigo: { type: String, required: true },
    pregunta_texto: { type: String, required: true },
    categoria: { type: String, required: true },
    valor: { type: mongoose_1.Schema.Types.Mixed, required: true },
    comentario: String,
    respondida_en: { type: Date, default: Date.now }
}, { _id: false });
const MetricasFormularioSchema = new mongoose_1.Schema({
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
const FormularioSatisfaccionArbitroSchema = new mongoose_1.Schema({
    id_partido: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Partido',
        required: true
    },
    id_arbitro: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    id_liga: {
        type: mongoose_1.Schema.Types.ObjectId,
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
FormularioSatisfaccionArbitroSchema.virtual('esta_expirado').get(function () {
    return new Date() > this.expira_en && this.estado !== 'completado';
});
FormularioSatisfaccionArbitroSchema.virtual('porcentaje_completado').get(function () {
    if (this.metricas.total_preguntas === 0)
        return 0;
    return Math.round((this.metricas.preguntas_respondidas / this.metricas.total_preguntas) * 100);
});
// ============================================
// EXPORT
// ============================================
exports.FormularioSatisfaccionArbitro = (0, mongoose_1.model)('FormularioSatisfaccionArbitro', FormularioSatisfaccionArbitroSchema);
exports.default = exports.FormularioSatisfaccionArbitro;
