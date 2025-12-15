"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validarParticipanteCategoria = exports.sugerirCategoria = exports.obtenerPorId = exports.obtenerTodasCategorias = void 0;
const getCategoria_service_1 = __importDefault(require("../../../services/categoria/get/getCategoria.service"));
/**
 * GET /api/categorias/activas
 * Obtener todas las categorías activas
 */
const obtenerTodasCategorias = async (req, res) => {
    try {
        const filtros = {
            genero: req.query.genero
        };
        const categorias = await getCategoria_service_1.default.listarActivas(filtros);
        res.status(200).json({
            success: true,
            message: 'Categorías obtenidas exitosamente',
            total: categorias.length,
            data: categorias
        });
    }
    catch (error) {
        console.error('Error al obtener categorías:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerTodasCategorias = obtenerTodasCategorias;
/**
 * GET /api/categorias/:id
 * Obtener categoría por ID
 */
const obtenerPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const categoria = await getCategoria_service_1.default.obtenerPorId(id);
        if (!categoria) {
            res.status(404).json({
                success: false,
                message: 'Categoría no encontrada'
            });
            return;
        }
        res.status(200).json({
            success: true,
            message: 'Categoría obtenida exitosamente',
            data: categoria
        });
    }
    catch (error) {
        console.error('Error al obtener categoría:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerPorId = obtenerPorId;
/**
 * GET /api/categorias/sugerir
 * Sugerir categoría apropiada según edad y género
 */
const sugerirCategoria = async (req, res) => {
    try {
        const edad = parseInt(req.query.edad);
        const genero = req.query.genero;
        if (!edad || !genero) {
            res.status(400).json({
                success: false,
                message: 'Se requieren los parámetros: edad y genero'
            });
            return;
        }
        const categorias = await getCategoria_service_1.default.buscarCategoriasApropiadas(edad, genero);
        res.status(200).json({
            success: true,
            total: categorias.length,
            data: categorias.map(cat => ({
                _id: cat._id,
                codigo: cat.codigo_categoria,
                nombre: cat.nombre_categoria,
                descripcion_edad: cat.configuracion_edad.descripcion_edad,
                genero: cat.genero
            }))
        });
    }
    catch (error) {
        console.error('Error al sugerir categoría:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.sugerirCategoria = sugerirCategoria;
/**
 * POST /api/categorias/validar
 * Validar si un participante puede estar en una categoría
 */
const validarParticipanteCategoria = async (req, res) => {
    try {
        const { id_categoria, edad, genero } = req.body;
        if (!id_categoria || !edad || !genero) {
            res.status(400).json({
                success: false,
                message: 'Se requieren: id_categoria, edad y genero'
            });
            return;
        }
        const validacion = await getCategoria_service_1.default.validarParticipanteCategoria(id_categoria, edad, genero);
        if (!validacion.valido) {
            res.status(400).json({
                success: false,
                errores: validacion.errores
            });
            return;
        }
        res.status(200).json({
            success: true,
            mensaje: 'El participante puede registrarse en esta categoría',
            data: {
                categoria: validacion.categoria?.nombre_categoria,
                codigo: validacion.categoria?.codigo_categoria
            }
        });
    }
    catch (error) {
        console.error('Error al validar categoría:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.validarParticipanteCategoria = validarParticipanteCategoria;
