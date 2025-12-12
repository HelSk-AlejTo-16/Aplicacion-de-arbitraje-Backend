// src/controllers/categoria/get/getCategoria.controller.ts
import { Request, Response } from 'express';
import CategoriaService from '../../../services/categoria/get/getCategoria.service';

/**
 * GET /api/categorias/activas
 * Obtener todas las categorías activas
 */
export const obtenerTodasCategorias = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const filtros = {
            genero: req.query.genero as string
        };

        const categorias = await CategoriaService.listarActivas(filtros);
        
        res.status(200).json({
            success: true,
            message: 'Categorías obtenidas exitosamente',
            total: categorias.length,
            data: categorias
        });
    } catch (error: any) {
        console.error('Error al obtener categorías:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * GET /api/categorias/:id
 * Obtener categoría por ID
 */
export const obtenerPorId = async (
    req: Request<{ id: string }>,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;
        const categoria = await CategoriaService.obtenerPorId(id);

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
    } catch (error: any) {
        console.error('Error al obtener categoría:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * GET /api/categorias/sugerir
 * Sugerir categoría apropiada según edad y género
 */
export const sugerirCategoria = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const edad = parseInt(req.query.edad as string);
        const genero = req.query.genero as string;

        if (!edad || !genero) {
            res.status(400).json({
                success: false,
                message: 'Se requieren los parámetros: edad y genero'
            });
            return;
        }

        const categorias = await CategoriaService.buscarCategoriasApropiadas(edad, genero);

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

    } catch (error: any) {
        console.error('Error al sugerir categoría:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * POST /api/categorias/validar
 * Validar si un participante puede estar en una categoría
 */
export const validarParticipanteCategoria = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id_categoria, edad, genero } = req.body;

        if (!id_categoria || !edad || !genero) {
            res.status(400).json({
                success: false,
                message: 'Se requieren: id_categoria, edad y genero'
            });
            return;
        }

        const validacion = await CategoriaService.validarParticipanteCategoria(
            id_categoria,
            edad,
            genero
        );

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

    } catch (error: any) {
        console.error('Error al validar categoría:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};