"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.actualizarOrganizador = void 0;
const actualizarOrganizador_service_1 = __importDefault(require("../../../services/usuario/organizador/actualizarOrganizador.service"));
const firebase_service_1 = require("../../../services/firebase/firebase.service");
const actualizarOrganizador = async (req, res) => {
    try {
        const { id } = req.params;
        const datosActualizar = { ...req.body };
        const files = (req.files || {});
        const subirSiExiste = async (campo, carpeta) => {
            if (files && files[campo] && files[campo][0]) {
                console.log(`📤 Subiendo ${campo} a Firebase...`);
                const resultado = await firebase_service_1.FirebaseStorageService.subirArchivo(files[campo][0].path, carpeta);
                return resultado.url;
            }
            return null;
        };
        // 🔥 CORRECCIÓN: Solo asignar si existe una URL nueva
        const urlFoto = await subirSiExiste('foto', 'organizadores/fotos');
        if (urlFoto) {
            datosActualizar.foto = urlFoto;
        }
        const urlIne = await subirSiExiste('ine', 'organizadores/documentos');
        if (urlIne) {
            datosActualizar.ine = urlIne;
        }
        // Validar que hay datos para actualizar
        if (Object.keys(datosActualizar).length === 0) {
            res.status(400).json({
                success: false,
                message: "No se proporcionaron datos para actualizar el organizador."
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
        if (datosActualizar.datos_organizacion?.fecha_creacion_organizacion) {
            const fecha = new Date(datosActualizar.datos_organizacion.fecha_creacion_organizacion);
            if (isNaN(fecha.getTime())) {
                res.status(400).json({
                    success: false,
                    message: 'El formato de fecha_creacion_organizacion no es válido'
                });
                return;
            }
        }
        // Llamar al servicio
        const organizadorActualizado = await actualizarOrganizador_service_1.default.actualizarOrganizador(id, datosActualizar);
        if (!organizadorActualizado) {
            res.status(404).json({
                success: false,
                message: 'Organizador no encontrado'
            });
            return;
        }
        // Obtener sin contraseña
        const organizadorRespuesta = actualizarOrganizador_service_1.default.obtenerUsuarioSinContraseña(organizadorActualizado);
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
exports.actualizarOrganizador = actualizarOrganizador;
