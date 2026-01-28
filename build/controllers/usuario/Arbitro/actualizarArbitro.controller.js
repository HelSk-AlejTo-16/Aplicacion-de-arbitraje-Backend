"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.actualizarArbitro = void 0;
const actualizarArbitro_service_1 = __importDefault(require("../../../services/usuario/arbitro/actualizarArbitro.service"));
const firebase_service_1 = require("../../../services/firebase/firebase.service");
const actualizarArbitro = async (req, res) => {
    try {
        const { id } = req.params;
        const datosActualizar = { ...req.body };
        const files = (req.files || {});
        // Función helper para subir archivos a Firebase
        const subirSiExiste = async (campo, carpeta) => {
            if (files && files[campo] && files[campo][0]) {
                console.log(`📤 Subiendo ${campo} a Firebase...`);
                const resultado = await firebase_service_1.FirebaseStorageService.subirArchivo(files[campo][0].path, carpeta);
                return resultado.url;
            }
            return null;
        };
        // 🔥 Subir archivos a Firebase si existen
        const urlFoto = await subirSiExiste('foto', 'arbitros/fotos');
        if (urlFoto) {
            datosActualizar.foto = urlFoto;
        }
        const urlDocumento = await subirSiExiste('documento_arbitro', 'arbitros/documentos');
        if (urlDocumento) {
            datosActualizar.documento_arbitro = urlDocumento;
        }
        // Validar que hay datos para actualizar
        if (Object.keys(datosActualizar).length === 0) {
            res.status(400).json({
                success: false,
                message: "No se proporcionaron datos para actualizar el árbitro."
            });
            return;
        }
        // ✅ VALIDACIONES SOBRE DATOS PLANOS (como vienen del request)
        // Validar correo (puede venir como 'correo' plano)
        const correo = datosActualizar.correo || datosActualizar.datos_personales?.correo;
        if (correo) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(correo)) {
                res.status(400).json({
                    success: false,
                    message: 'El formato del correo no es válido'
                });
                return;
            }
        }
        // Validar contraseña (puede venir como 'contraseña' plano)
        const contraseña = datosActualizar.contraseña || datosActualizar.datos_personales?.contraseña;
        if (contraseña) {
            if (contraseña.length < 8) {
                res.status(400).json({
                    success: false,
                    message: 'La contraseña debe tener al menos 8 caracteres'
                });
                return;
            }
        }
        // Validar sexo (puede venir como 'sexo' plano)
        const sexo = datosActualizar.sexo || datosActualizar.datos_personales?.sexo;
        if (sexo) {
            if (sexo !== 'H' && sexo !== 'M') {
                res.status(400).json({
                    success: false,
                    message: 'El sexo debe ser H (Hombre) o M (Mujer)'
                });
                return;
            }
        }
        // Validar fecha_nacimiento (puede venir como 'fecha_nacimiento' plano)
        const fechaNacimiento = datosActualizar.fecha_nacimiento || datosActualizar.datos_personales?.fecha_nacimiento;
        if (fechaNacimiento) {
            const fecha = new Date(fechaNacimiento);
            if (isNaN(fecha.getTime())) {
                res.status(400).json({
                    success: false,
                    message: 'El formato de fecha_nacimiento no es válido'
                });
                return;
            }
        }
        // Validación específica de árbitro: número de licencia
        if (datosActualizar.numero_licencia !== undefined) {
            if (typeof datosActualizar.numero_licencia !== 'string' ||
                datosActualizar.numero_licencia.trim() === '') {
                res.status(400).json({
                    success: false,
                    message: 'El número de licencia debe ser una cadena no vacía'
                });
                return;
            }
        }
        // Llamar al servicio (aquí se reconstruye la estructura)
        const arbitroActualizado = await actualizarArbitro_service_1.default.actualizarArbitro(id, datosActualizar);
        if (!arbitroActualizado) {
            res.status(404).json({
                success: false,
                message: 'Árbitro no encontrado'
            });
            return;
        }
        // Obtener sin contraseña
        const arbitroRespuesta = actualizarArbitro_service_1.default.obtenerUsuarioSinContraseña(arbitroActualizado);
        res.status(200).json({
            success: true,
            message: 'Árbitro actualizado exitosamente',
            data: arbitroRespuesta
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
exports.actualizarArbitro = actualizarArbitro;
