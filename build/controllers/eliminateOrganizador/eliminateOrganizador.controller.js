"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.obtenerEstadoEliminacion = exports.eliminarPermanentemente = exports.reactivarCuenta = exports.desactivarCuenta = void 0;
const eliminateOrganizador_service_1 = __importDefault(require("../../services/eliminateOrganizador/eliminateOrganizador.service"));
/**
 * Desactiva una cuenta (soft delete)
 */
const desactivarCuenta = async (req, res) => {
    try {
        const { id } = req.params; // ← EXTRAER ID AQUÍ
        // --- AÑADE ESTO ---
        console.log('====================================');
        console.log('CONTROLADOR: Ha entrado a desactivarCuenta');
        console.log('CONTROLADOR: El ID extraído es:', id);
        console.log('CONTROLADOR: El tipo de ID es:', typeof id);
        console.log('====================================');
        // --- FIN ---
        const organizador = await eliminateOrganizador_service_1.default.desactivarCuenta(id);
        if (!organizador) {
            res.status(404).json({
                success: false,
                message: 'Organizador no encontrado'
            });
            return;
        }
        const organizadorRespuesta = eliminateOrganizador_service_1.default.obtenerOrganizadorSinContraseña(organizador);
        res.status(200).json({
            success: true,
            message: 'Cuenta desactivada. Se eliminará permanentemente en 30 días',
            data: organizadorRespuesta,
            info: {
                fecha_eliminacion: organizador.fecha_eliminacion,
                dias_para_eliminar: 30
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
        const { id } = req.params; // ← EXTRAER ID AQUÍ
        const organizador = await eliminateOrganizador_service_1.default.reactivarCuenta(id);
        if (!organizador) {
            res.status(404).json({
                success: false,
                message: 'Organizador no encontrado'
            });
            return;
        }
        const organizadorRespuesta = eliminateOrganizador_service_1.default.obtenerOrganizadorSinContraseña(organizador);
        res.status(200).json({
            success: true,
            message: 'Cuenta reactivada exitosamente',
            data: organizadorRespuesta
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
        const { id } = req.params; // ← EXTRAER ID AQUÍ
        const resultado = await eliminateOrganizador_service_1.default.eliminarPermanentemente(id);
        res.status(200).json({
            success: true,
            message: resultado.message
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
        const { id } = req.params; // ← EXTRAER ID AQUÍ
        const estado = await eliminateOrganizador_service_1.default.obtenerEstadoEliminacion(id);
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
