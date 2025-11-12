"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.obtenerEstadisticasEliminacion = exports.obtenerEstadoEliminacion = exports.eliminarPermanentemente = exports.reactivarCuenta = exports.desactivarCuenta = void 0;
const eliminarUsuario_service_1 = __importDefault(require("../../../services/usuario/delete/eliminarUsuario.service"));
/**
 * Desactiva una cuenta (soft delete)
 */
const desactivarCuenta = async (req, res) => {
    try {
        const { id } = req.params;
        console.log('====================================');
        console.log('CONTROLADOR: Ha entrado a desactivarCuenta');
        console.log('CONTROLADOR: El ID extraído es:', id);
        console.log('====================================');
        const usuario = await eliminarUsuario_service_1.default.desactivarCuenta(id);
        if (!usuario) {
            res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
            return;
        }
        const usuarioRespuesta = eliminarUsuario_service_1.default.obtenerUsuarioSinContraseña(usuario);
        res.status(200).json({
            success: true,
            message: 'Cuenta desactivada. Se eliminará permanentemente en 30 días',
            data: usuarioRespuesta,
            info: {
                fecha_eliminacion: usuario.fecha_eliminacion,
                dias_para_eliminar: 30,
                tipo_usuario: usuario.tipo
            }
        });
    }
    catch (error) {
        console.error('Error al desactivar cuenta:', error);
        if (error.message.includes('no encontrado') ||
            error.message.includes('ya está desactivada')) {
            const status = error.message.includes('no encontrado') ? 404 : 400;
            res.status(status).json({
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
exports.desactivarCuenta = desactivarCuenta;
/**
 * Reactiva una cuenta desactivada
 */
const reactivarCuenta = async (req, res) => {
    try {
        const { id } = req.params;
        const usuario = await eliminarUsuario_service_1.default.reactivarCuenta(id);
        if (!usuario) {
            res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
            return;
        }
        const usuarioRespuesta = eliminarUsuario_service_1.default.obtenerUsuarioSinContraseña(usuario);
        res.status(200).json({
            success: true,
            message: 'Cuenta reactivada exitosamente',
            data: usuarioRespuesta,
            info: {
                tipo_usuario: usuario.tipo
            }
        });
    }
    catch (error) {
        console.error('Error al reactivar cuenta:', error);
        if (error.message.includes('no encontrado') ||
            error.message.includes('ya está activa') ||
            error.message.includes('Han pasado')) {
            const status = error.message.includes('no encontrado') ? 404 : 400;
            res.status(status).json({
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
exports.reactivarCuenta = reactivarCuenta;
/**
 * Elimina permanentemente una cuenta (admin)
 */
const eliminarPermanentemente = async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await eliminarUsuario_service_1.default.eliminarPermanentemente(id);
        res.status(200).json({
            success: true,
            message: resultado.message,
            info: {
                tipo_usuario_eliminado: resultado.tipo_usuario
            }
        });
    }
    catch (error) {
        console.error('Error al eliminar permanentemente:', error);
        if (error.message.includes('no encontrado') ||
            error.message.includes('Solo se pueden') ||
            error.message.includes('Faltan')) {
            const status = error.message.includes('no encontrado') ? 404 : 400;
            res.status(status).json({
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
 * Obtiene el estado de eliminación de una cuenta
 */
const obtenerEstadoEliminacion = async (req, res) => {
    try {
        const { id } = req.params;
        const estado = await eliminarUsuario_service_1.default.obtenerEstadoEliminacion(id);
        res.status(200).json({
            success: true,
            data: estado
        });
    }
    catch (error) {
        console.error('Error al obtener estado:', error);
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
 * Obtiene estadísticas de cuentas desactivadas
 */
const obtenerEstadisticasEliminacion = async (req, res) => {
    try {
        const estadisticas = await eliminarUsuario_service_1.default.obtenerEstadisticasEliminacion();
        res.status(200).json({
            success: true,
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
