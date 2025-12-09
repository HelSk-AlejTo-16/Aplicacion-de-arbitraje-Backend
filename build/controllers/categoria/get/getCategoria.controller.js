"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.obtenerPorCodigo = exports.obtenerTodasCategorias = void 0;
const getCategoria_service_1 = require("../../../services/categoria/get/getCategoria.service");
const obtenerTodasCategorias = async (req, res) => {
    try {
        const categorias = await getCategoria_service_1.GetCategoriaService.obtenerTodasCategorias();
        res.status(200).json({
            success: true,
            message: 'categorias obtenidos exitosamente',
            data: categorias
        });
    }
    catch (error) {
        console.error('Error al obtener Categorias:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerTodasCategorias = obtenerTodasCategorias;
const obtenerPorCodigo = async (req, res) => {
    try {
        const { codigo } = req.params;
        const categoria = await getCategoria_service_1.GetCategoriaService.obtenerPorCodigo(codigo);
        res.status(200).json({
            success: true,
            message: 'Categoría obtenida exitosamente',
            data: categoria
        });
    }
    catch (error) {
        if (error.message === "No hay categoria con esa clave") {
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }
        console.error('Error al obtener Categorias:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerPorCodigo = obtenerPorCodigo;
