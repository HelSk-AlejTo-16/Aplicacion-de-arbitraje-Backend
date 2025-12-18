"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.eliminarJugador = exports.actualizarJugador = exports.agregarJugador = exports.actualizarDatosEquipo = void 0;
const updateEquipo_service_1 = __importDefault(require("../../../services/equipo/update/updateEquipo.service"));
const cloudinary_service_1 = require("../../../services/cloudinary/cloudinary.service");
const Equipo_1 = __importDefault(require("../../../models/BD/Equipo"));
/**
 * Actualiza datos generales del equipo (logo, lugar_residencia)
 */
const actualizarDatosEquipo = async (req, res) => {
    try {
        const { identificador } = req.params;
        // 1. BUSCAR EL EQUIPO ACTUAL (Para poder borrar la foto vieja)
        const equipoActual = await Equipo_1.default.findById(identificador);
        if (!equipoActual) {
            res.status(404).json({ success: false, message: 'Equipo no encontrado para actualización' });
            return;
        }
        // 2. PARSEAR EL BODY (Por si viene como string en form-data)
        let datosEquipoBody = req.body.datos_equipo;
        if (typeof datosEquipoBody === 'string') {
            try {
                datosEquipoBody = JSON.parse(datosEquipoBody);
            }
            catch (e) {
                datosEquipoBody = {};
            }
        }
        else {
            datosEquipoBody = datosEquipoBody || {};
        }
        // Extraemos variables finales
        const lugar_residencia = datosEquipoBody.lugar_residencia || req.body.lugar_residencia; // Soporte plano y anidado
        const estado = req.body.estado;
        let urlLogoFinal = equipoActual.logo_equipo; // Por defecto, se queda el que ya tenía
        // 3. LÓGICA DE CLOUDINARY
        if (req.file) {
            console.log('🔄 Detectada nueva imagen, actualizando logo...');
            // A) Borrar logo anterior si existe
            if (equipoActual.logo_equipo) {
                const publicIdViejo = cloudinary_service_1.CloudinaryService.obtenerPublicIdDeUrl(equipoActual.logo_equipo);
                await cloudinary_service_1.CloudinaryService.eliminarArchivo(publicIdViejo);
            }
            // B) Subir nuevo logo
            const resultado = await cloudinary_service_1.CloudinaryService.subirArchivo(req.file.path, 'equipos/logos');
            urlLogoFinal = resultado.url;
        }
        // 4. VALIDACIÓN FLEXIBLE
        if (!lugar_residencia && !req.file && !estado) {
            res.status(400).json({
                success: false,
                message: 'Debe proporcionar al menos un campo para actualizar (lugar_residencia, logo o estado)'
            });
            return;
        }
        // 5. LLAMAR AL SERVICIO
        const equipo = await updateEquipo_service_1.default.actualizarDatosEquipo(identificador, {
            logo_equipo: urlLogoFinal,
            lugar_residencia,
            estado
        });
        res.status(200).json({
            success: true,
            message: 'Equipo actualizado exitosamente',
            data: equipo
        });
    }
    catch (error) {
        console.error('Error al actualizar equipo:', error);
        if (error.message.includes('no encontrado')) {
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }
        if (error.message.includes('inactivo')) {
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
exports.actualizarDatosEquipo = actualizarDatosEquipo;
/**
 * Agrega un jugador al equipo
 */
const agregarJugador = async (req, res) => {
    try {
        const { identificador } = req.params;
        const { id_jugador, posicion_principal, posiciones_secundarias, numero_camiseta, estado } = req.body;
        // Validaciones
        if (!id_jugador || !posicion_principal || !numero_camiseta) {
            res.status(400).json({
                success: false,
                message: 'Faltan datos obligatorios: id_jugador, posicion_principal, numero_camiseta'
            });
            return;
        }
        if (numero_camiseta < 1 || numero_camiseta > 99) {
            res.status(400).json({
                success: false,
                message: 'El número de camiseta debe estar entre 1 y 99'
            });
            return;
        }
        const equipo = await updateEquipo_service_1.default.agregarJugador(identificador, {
            id_jugador,
            posicion_principal,
            posiciones_secundarias,
            numero_camiseta,
            estado
        });
        res.status(200).json({
            success: true,
            message: 'Jugador agregado exitosamente',
            data: equipo
        });
    }
    catch (error) {
        console.error('Error al agregar jugador:', error);
        if (error.message.includes('no encontrado')) {
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }
        if (error.message.includes('ya pertenece') ||
            error.message.includes('ocupado') ||
            error.message.includes('retirado') ||
            error.message.includes('inactivo')) {
            res.status(400).json({
                success: false,
                message: error.message
            });
            return;
        }
        if (error.name === 'CastError') {
            res.status(400).json({
                success: false,
                message: 'ID de jugador inválido'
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
exports.agregarJugador = agregarJugador;
/**
 * Actualiza datos de un jugador existente
 */
const actualizarJugador = async (req, res) => {
    try {
        const { identificador, idJugador } = req.params;
        const { posicion_principal, posiciones_secundarias, numero_camiseta, estado } = req.body;
        if (!posicion_principal && !posiciones_secundarias && !numero_camiseta && !estado) {
            res.status(400).json({
                success: false,
                message: 'Debe proporcionar al menos un campo para actualizar'
            });
            return;
        }
        if (numero_camiseta && (numero_camiseta < 1 || numero_camiseta > 99)) {
            res.status(400).json({
                success: false,
                message: 'El número de camiseta debe estar entre 1 y 99'
            });
            return;
        }
        const equipo = await updateEquipo_service_1.default.actualizarJugador(identificador, idJugador, {
            posicion_principal,
            posiciones_secundarias,
            numero_camiseta,
            estado
        });
        res.status(200).json({
            success: true,
            message: 'Jugador actualizado exitosamente',
            data: equipo
        });
    }
    catch (error) {
        console.error('Error al actualizar jugador:', error);
        if (error.message.includes('no encontrado')) {
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }
        if (error.message.includes('no está disponible') || error.message.includes('inactivo')) {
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
exports.actualizarJugador = actualizarJugador;
/**
 * Elimina un jugador del equipo
 */
const eliminarJugador = async (req, res) => {
    try {
        const { identificador, idJugador } = req.params;
        const equipo = await updateEquipo_service_1.default.eliminarJugador(identificador, idJugador);
        res.status(200).json({
            success: true,
            message: 'Jugador eliminado del equipo exitosamente',
            data: equipo
        });
    }
    catch (error) {
        console.error('Error al eliminar jugador:', error);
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
exports.eliminarJugador = eliminarJugador;
