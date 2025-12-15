"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listarPorCategoria = exports.listarParticipantes = exports.obtenerParticipantePorId = void 0;
const Usuario_model_1 = __importDefault(require("../../../models/BD/Usuario.model"));
/**
 * GET /api/participantes/:id
 * Obtener un participante por ID
 */
const obtenerParticipantePorId = async (req, res) => {
    try {
        const { id } = req.params;
        const participante = await Usuario_model_1.default.findOne({
            id_usuario: id,
            tipo: 'participante'
        }).select('-datos_personales.contraseña');
        if (!participante) {
            res.status(404).json({
                success: false,
                message: 'Participante no encontrado'
            });
            return;
        }
        res.status(200).json({
            success: true,
            data: participante
        });
    }
    catch (error) {
        console.error('Error al obtener participante:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerParticipantePorId = obtenerParticipantePorId;
/**
 * GET /api/participantes
 * Listar todos los participantes con filtros opcionales
 */
const listarParticipantes = async (req, res) => {
    try {
        const filtros = { tipo: 'participante' };
        // Filtros opcionales
        if (req.query.clave_organizacion) {
            filtros.clave_organizacion = req.query.clave_organizacion;
        }
        if (req.query.categoria) {
            filtros['categoria.id_categoria'] = req.query.categoria;
        }
        if (req.query.estado) {
            filtros.estado = req.query.estado;
        }
        const participantes = await Usuario_model_1.default.find(filtros)
            .select('-datos_personales.contraseña')
            .sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            message: "Participantes",
            total: participantes.length,
            data: participantes
        });
    }
    catch (error) {
        console.error('Error al listar participantes:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.listarParticipantes = listarParticipantes;
const listarPorCategoria = async (req, res) => {
    try {
        const { id_categoria } = req.params;
        const participantes = await Usuario_model_1.default.find({
            tipo: 'participante',
            'categoria.id_categoria': id_categoria
        })
            .select('-datos_personales.contraseña')
            .populate('categoria.id_categoria', 'nombre_categoria codigo_categoria')
            .sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            categoria: id_categoria,
            total: participantes.length,
            data: participantes
        });
    }
    catch (error) {
        console.error('Error al listar por categoría:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.listarPorCategoria = listarPorCategoria;
