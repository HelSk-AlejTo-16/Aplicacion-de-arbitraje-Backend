"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.eliminarEquiposVencidos = exports.obtenerEstadisticasEliminacion = exports.obtenerEquiposProximosAEliminar = exports.obtenerEstadoEliminacion = exports.eliminarPermanentemente = exports.reactivarEquipo = exports.desactivarEquipo = void 0;
const deleteEquipo_service_1 = __importDefault(require("../../../services/equipo/delete/deleteEquipo.service"));
/**
 * Desactiva un equipo (soft delete)
 */
const desactivarEquipo = async (req, res) => {
    try {
        const { identificador } = req.params;
        const equipo = await deleteEquipo_service_1.default.desactivarEquipo(identificador);
        res.status(200).json({
            success: true,
            message: 'Equipo desactivado exitosamente. Será eliminado permanentemente en 30 días.',
            data: {
                clave_organizacion: equipo?.clave_organizacion,
                nombre_equipo: equipo?.nombre_equipo,
                estado: equipo?.estado
            }
        });
    }
    catch (error) {
        console.error('Error al desactivar equipo:', error);
        if (error.message.includes('no encontrado')) {
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }
        if (error.message.includes('ya está desactivado')) {
            res.status(400).json({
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
exports.desactivarEquipo = desactivarEquipo;
/**
 * Reactiva un equipo desactivado
 */
const reactivarEquipo = async (req, res) => {
    try {
        const { identificador } = req.params;
        const equipo = await deleteEquipo_service_1.default.reactivarEquipo(identificador);
        res.status(200).json({
            success: true,
            message: 'Equipo reactivado exitosamente',
            data: {
                clave_organizacion: equipo?.clave_organizacion,
                nombre_equipo: equipo?.nombre_equipo,
                estado: equipo?.estado
            }
        });
    }
    catch (error) {
        console.error('Error al reactivar equipo:', error);
        if (error.message.includes('no encontrado')) {
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }
        if (error.message.includes('ya está activo') || error.message.includes('30 días')) {
            res.status(400).json({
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
exports.reactivarEquipo = reactivarEquipo;
/**
 * Elimina permanentemente un equipo
 */
const eliminarPermanentemente = async (req, res) => {
    try {
        const { identificador } = req.params;
        const resultado = await deleteEquipo_service_1.default.eliminarPermanentemente(identificador);
        res.status(200).json({
            success: true,
            message: resultado.message,
            data: {
                nombre_equipo: resultado.nombre_equipo,
                clave_organizacion: resultado.clave_organizacion
            }
        });
    }
    catch (error) {
        console.error('Error al eliminar equipo permanentemente:', error);
        if (error.message.includes('no encontrado')) {
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }
        if (error.message.includes('Solo se pueden') ||
            error.message.includes('Faltan') ||
            error.message.includes('no tiene fecha')) {
            res.status(400).json({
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
exports.eliminarPermanentemente = eliminarPermanentemente;
/**
 * Obtiene el estado de eliminación de un equipo
 */
const obtenerEstadoEliminacion = async (req, res) => {
    try {
        const { identificador } = req.params;
        const estado = await deleteEquipo_service_1.default.obtenerEstadoEliminacion(identificador);
        res.status(200).json({
            success: true,
            message: 'Estado de eliminación obtenido exitosamente',
            data: estado
        });
    }
    catch (error) {
        console.error('Error al obtener estado de eliminación:', error);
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
exports.obtenerEstadoEliminacion = obtenerEstadoEliminacion;
/**
 * Obtiene equipos próximos a eliminarse
 */
const obtenerEquiposProximosAEliminar = async (req, res) => {
    try {
        const equipos = await deleteEquipo_service_1.default.obtenerEquiposProximosAEliminar();
        res.status(200).json({
            success: true,
            message: 'Equipos próximos a eliminar obtenidos exitosamente',
            data: equipos
        });
    }
    catch (error) {
        console.error('Error al obtener equipos próximos a eliminar:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerEquiposProximosAEliminar = obtenerEquiposProximosAEliminar;
/**
 * Obtiene estadísticas de eliminación
 */
const obtenerEstadisticasEliminacion = async (req, res) => {
    try {
        const estadisticas = await deleteEquipo_service_1.default.obtenerEstadisticasEliminacion();
        res.status(200).json({
            success: true,
            message: 'Estadísticas de eliminación obtenidas exitosamente',
            data: estadisticas
        });
    }
    catch (error) {
        console.error('Error al obtener estadísticas:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerEstadisticasEliminacion = obtenerEstadisticasEliminacion;
/**
 * Ejecuta la eliminación de equipos vencidos (para cron job)
 */
const eliminarEquiposVencidos = async (req, res) => {
    try {
        const resultado = await deleteEquipo_service_1.default.eliminarEquiposVencidos();
        res.status(200).json({
            success: true,
            message: `Se eliminaron ${resultado.eliminados} equipos vencidos`,
            data: resultado
        });
    }
    catch (error) {
        console.error('Error al eliminar equipos vencidos:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.eliminarEquiposVencidos = eliminarEquiposVencidos;
