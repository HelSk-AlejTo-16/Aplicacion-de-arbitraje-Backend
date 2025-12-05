"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.actualizarObservador = void 0;
const actualizarObservadorservice_1 = __importDefault(require("../../../services/usuario/observador/actualizarObservadorservice"));
const actualizarObservador = async (req, res) => {
    try {
        const { id } = req.params;
        const datosActualizar = req.body;
        // Validar que hay datos para actualizar
        if (Object.keys(datosActualizar).length === 0) {
            res.status(400).json({
                success: false,
                message: "No se proporcionaron datos para actualizar el árbitro."
            });
            return;
        }
        // Validaciones básicas
        if (datosActualizar.datos_personales?.correo) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(datosActualizar.datos_personales.correo)) {
                res.status(400).json({
                    success: false,
                    message: 'El formato del correo no es válido'
                });
                return;
            }
        }
        if (datosActualizar.datos_personales?.contraseña) {
            if (datosActualizar.datos_personales.contraseña.length < 8) {
                res.status(400).json({
                    success: false,
                    message: 'La contraseña debe tener al menos 8 caracteres'
                });
                return;
            }
        }
        if (datosActualizar.datos_personales?.sexo) {
            if (datosActualizar.datos_personales.sexo !== 'H' &&
                datosActualizar.datos_personales.sexo !== 'M') {
                res.status(400).json({
                    success: false,
                    message: 'El sexo debe ser H (Hombre) o M (Mujer)'
                });
                return;
            }
        }
        if (datosActualizar.datos_personales?.fecha_nacimiento) {
            const fecha = new Date(datosActualizar.datos_personales.fecha_nacimiento);
            if (isNaN(fecha.getTime())) {
                res.status(400).json({
                    success: false,
                    message: 'El formato de fecha_nacimiento no es válido'
                });
                return;
            }
        }
        if (datosActualizar.documento_observador) {
            if (typeof datosActualizar.documento_observador !== 'string' ||
                datosActualizar.documento_observador.trim() === '') {
                res.status(400).json({
                    success: false,
                    message: 'El documento_observador de árbitro debe ser una cadena no vacía'
                });
                return;
            }
        }
        if (datosActualizar.numero_licencia) {
            if (typeof datosActualizar.numero_licencia !== 'string' ||
                datosActualizar.numero_licencia.trim() === '') {
                res.status(400).json({
                    success: false,
                    message: 'El numero_licencia de árbitro debe ser una cadena no vacía'
                });
                return;
            }
        }
        const ArbitroActualizado = await actualizarObservadorservice_1.default.actualizarObservador(id, datosActualizar);
        if (!ArbitroActualizado) {
            res.status(404).json({
                success: false,
                message: 'Observador no encontrado'
            });
            return;
        }
        //obtener sin contraseña
        const observadorRespuesta = actualizarObservadorservice_1.default.obtenerUsuarioSinContraseña(ArbitroActualizado);
        res.status(200).json({
            success: true,
            message: 'Observador actualizado exitosamente',
            data: observadorRespuesta
        });
    }
    catch (error) {
        console.error('Error al actualizar árbitro:', error);
        if (error.name === 'ValidationError') {
            const errores = Object.values(error.errors).map((e) => e.message);
            res.status(400).json({
                success: false,
                message: 'Error de validación',
                errores
            });
            return;
        }
        if (error.code === 11000) {
            const campo = Object.keys(error.keyPattern)[0];
            res.status(409).json({
                success: false,
                message: `Ya existe un usuario con ese ${campo}`
            });
            return;
        }
        if (error.message.includes('Ya existe') ||
            error.message.includes('no encontrado') ||
            error.message.includes('inválido')) {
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
exports.actualizarObservador = actualizarObservador;
