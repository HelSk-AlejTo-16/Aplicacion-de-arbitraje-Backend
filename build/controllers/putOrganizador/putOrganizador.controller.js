"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.actualizarOrganizador = void 0;
const putOrganizador_service_1 = __importDefault(require("../../services/putOrganizador/putOrganizador.service"));
const actualizarOrganizador = async (req, res) => {
    try {
        const { id } = req.params;
        const datosAcutalizar = req.body;
        if (Object.keys(datosAcutalizar).length === 0) {
            res.status(400).json({
                success: false,
                message: "No se proporcionaron datos para actualizar el organizador."
            });
            return;
        }
        if (datosAcutalizar.datos_personales?.correo) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(datosAcutalizar.datos_personales.correo)) {
                res.status(400).json({
                    success: false,
                    message: 'El formato del correo no es válido'
                });
                return;
            }
        }
        if (datosAcutalizar.datos_personales?.contraseña) {
            if (datosAcutalizar.datos_personales.contraseña.length < 8) {
                res.status(400).json({
                    success: false,
                    message: 'La contraseña debe tener al menos 8 caracteres'
                });
                return;
            }
        }
        if (datosAcutalizar.datos_personales?.sexo) {
            if (datosAcutalizar.datos_personales.sexo !== 'H' &&
                datosAcutalizar.datos_personales.sexo !== 'M') {
                res.status(400).json({
                    success: false,
                    message: 'El sexo debe ser H (Hombre) o M (Mujer)'
                });
                return;
            }
        }
        /* if (datosAcutalizar.estado) {
        const estadosValidos = ['activo', 'inactivo', 'suspendido'];
        if (!estadosValidos.includes(dat.estado)) {
          res.status(400).json({
            success: false,
            message: 'El estado debe ser: activo, inactivo o suspendido'
          });
          return;
          
        }*/
        if (datosAcutalizar.datos_personales?.fecha_nacimiento) {
            const fecha = new Date(datosAcutalizar.datos_personales.fecha_nacimiento);
            if (isNaN(fecha.getTime())) {
                res.status(400).json({
                    success: false,
                    message: 'El formato de fecha_nacimiento no es válido'
                });
                return;
            }
        }
        if (datosAcutalizar.datos_organizacion?.fecha_creacion_organizacion) {
            const fecha = new Date(datosAcutalizar.datos_organizacion.fecha_creacion_organizacion);
            if (isNaN(fecha.getTime())) {
                res.status(400).json({
                    success: false,
                    message: 'El formato de fecha_creacion_organizacion no es válido'
                });
                return;
            }
        }
        // Llamar al servicio
        const organizadorActualizado = await putOrganizador_service_1.default.actualizarOrganizador(id, datosAcutalizar);
        if (!organizadorActualizado) {
            res.status(404).json({
                success: false,
                message: 'Organizador no encontrado'
            });
            return;
        }
        // Obtener sin contraseña
        const organizadorRespuesta = putOrganizador_service_1.default.obtenerOrganizadorSinContraseña(organizadorActualizado);
        res.status(200).json({
            success: true,
            message: 'Organizador actualizado exitosamente',
            data: organizadorRespuesta
        });
    }
    catch (error) {
        console.error('Error al actualizar organizador:', error);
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
                message: `Ya existe un organizador con ese ${campo}`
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
exports.actualizarOrganizador = actualizarOrganizador;
