"use strict";
/**
 * ============================================
 * CATÁLOGO DE PREGUNTAS DE SATISFACCIÓN
 * ============================================
 * Modelo escalable para gestionar las preguntas
 * de los formularios de bienestar psicológico
 * para árbitros post-partido.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.CatalogoPreguntasSatisfaccion = void 0;
const mongoose_1 = require("mongoose");
// ============================================
// SCHEMA
// ============================================
const OpcionRespuestaSchema = new mongoose_1.Schema({
    valor: { type: Number, required: true },
    etiqueta: { type: String, required: true },
    emoji: { type: String }
}, { _id: false });
const PreguntaSatisfaccionSchema = new mongoose_1.Schema({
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
        valor: mongoose_1.Schema.Types.Mixed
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
exports.CatalogoPreguntasSatisfaccion = (0, mongoose_1.model)('CatalogoPreguntasSatisfaccion', PreguntaSatisfaccionSchema);
exports.default = exports.CatalogoPreguntasSatisfaccion;
