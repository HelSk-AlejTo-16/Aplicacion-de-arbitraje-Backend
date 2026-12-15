"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.obtenerEstadisticasLiga = exports.obtenerPorIdEntrenador = exports.obtenerPorClaveOrganizacions = exports.obtenerPorNombre = exports.obtenerPorClaveOrganizacion = exports.obtenerPorId = exports.obtenerTodosLosEquipos = void 0;
const getEquipo_service_1 = require("../../../services/equipo/get/getEquipo.service");
/**
 * Obtiene todos los equipos
 */
const obtenerTodosLosEquipos = async (req, res) => {
    try {
        const equipos = await getEquipo_service_1.GetEquipoService.obtenerTodosLosEquipos();
        res.status(200).json({
            success: true,
            message: 'Equipos obtenidos exitosamente',
            data: equipos
        });
    }
    catch (error) {
        console.error('Error al obtener equipos:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerTodosLosEquipos = obtenerTodosLosEquipos;
/**
 * Obtiene un equipo por ID
 */
const obtenerPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const equipo = await getEquipo_service_1.GetEquipoService.obtenerPorId(id);
        res.status(200).json({
            success: true,
            message: 'Equipo obtenido exitosamente',
            data: equipo
        });
    }
    catch (error) {
        console.error('Error al obtener equipo:', error);
        if (error.message.includes('no encontrado')) {
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }
        // Error de ObjectId inválido
        if (error.name === 'CastError') {
            res.status(400).json({
                success: false,
                message: 'ID inválido'
            });
            return;
        }
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerPorId = obtenerPorId;
/**
 * Obtiene un equipo por clave de organización
 */
const obtenerPorClaveOrganizacion = async (req, res) => {
    try {
        const { clave_organizacion: clave } = req.params;
        // Validar formato básico de clave (EQP-XXX-#######)
        const claveRegex = /^ORG-[A-Z]{3}-\d{7}$/i;
        if (!claveRegex.test(clave)) {
            res.status(400).json({
                success: false,
                message: 'Formato de clave de organización inválido',
                ejemplo: 'EQP-BAL-2025002'
            });
            return;
        }
        const equipo = await getEquipo_service_1.GetEquipoService.obtenerPorClaveOrganizacion(clave);
        res.status(200).json({
            success: true,
            message: 'Equipo obtenido exitosamente',
            data: equipo
        });
    }
    catch (error) {
        console.error('Error al obtener equipo por clave:', error);
        if (error.message.includes('no encontrado')) {
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerPorClaveOrganizacion = obtenerPorClaveOrganizacion;
/**
 * Obtiene un equipo por nombre
 */
const obtenerPorNombre = async (req, res) => {
    try {
        const { nombre } = req.params;
        const equipo = await getEquipo_service_1.GetEquipoService.obtenerPorNombre(nombre);
        res.status(200).json({
            success: true,
            message: 'Equipo obtenido exitosamente',
            data: equipo
        });
    }
    catch (error) {
        console.error('Error al obtener equipo por nombre:', error);
        if (error.message.includes('no encontrado') || error.message.includes('No hay ninguno')) {
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerPorNombre = obtenerPorNombre;
/**
 * Obtiene equipos por ID de organizador
 */
const obtenerPorClaveOrganizacions = async (req, res) => {
    try {
        const { id } = req.params;
        const equipo = await getEquipo_service_1.GetEquipoService.obtenerPorClaveOrganizador(id);
        res.status(200).json({
            success: true,
            message: 'Equipo obtenido exitosamente',
            data: equipo
        });
    }
    catch (error) {
        console.error('Error al obtener equipo por ID de organizador:', error);
        if (error.message.includes('no encontrado') || error.message.includes('todavía no tiene')) {
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }
        // Error de ObjectId inválido
        if (error.name === 'CastError') {
            res.status(400).json({
                success: false,
                message: 'ID inválido'
            });
            return;
        }
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerPorClaveOrganizacions = obtenerPorClaveOrganizacions;
/**
 * Obtiene equipos por ID de entrenador
 */
const obtenerPorIdEntrenador = async (req, res) => {
    try {
        const { id } = req.params;
        const equipo = await getEquipo_service_1.GetEquipoService.obtenerPorClaveEntrenador(id);
        res.status(200).json({
            success: true,
            message: 'Equipo obtenido exitosamente',
            data: equipo
        });
    }
    catch (error) {
        console.error('Error al obtener equipo por ID de entrenador:', error);
        if (error.message.includes('no encontrado') || error.message.includes('todavía no tiene')) {
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }
        // Error de ObjectId inválido
        if (error.name === 'CastError') {
            res.status(400).json({
                success: false,
                message: 'ID inválido'
            });
            return;
        }
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerPorIdEntrenador = obtenerPorIdEntrenador;
/**
 * Obtiene las estadísticas de un equipo agrupadas por liga
 */
const obtenerEstadisticasLiga = async (req, res) => {
    try {
        const { id } = req.params;
        const estadisticas = await getEquipo_service_1.GetEquipoService.obtenerEstadisticasAgrupadas(id);
        res.status(200).json({
            success: true,
            message: 'Estadísticas por liga obtenidas exitosamente',
            data: estadisticas
        });
    }
    catch (error) {
        console.error('Error al obtener estadísticas por liga:', error);
        if (error.name === 'CastError') {
            res.status(400).json({
                success: false,
                message: 'ID inválido'
            });
            return;
        }
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerEstadisticasLiga = obtenerEstadisticasLiga;
