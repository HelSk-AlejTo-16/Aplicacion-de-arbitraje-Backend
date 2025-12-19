"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.actualizarObservador = void 0;
const actualizarObservadorservice_1 = __importDefault(require("../../../services/usuario/observador/actualizarObservadorservice"));
const firebase_service_1 = require("../../../services/firebase/firebase.service"); // 🎯 1. Importar Firebase
const actualizarObservador = async (req, res) => {
    try {
        const { id } = req.params;
        let datosActualizar = req.body; // 🎯 2. Cambiado a 'let' para poder modificarlo
        // -----------------------------------------------------------------------
        // 🎯 3. INICIO LÓGICA FIREBASE (Adaptada del Participante)
        // -----------------------------------------------------------------------
        const files = (req.files || {});
        if (Object.keys(files).length > 0) {
            console.log('📤 Archivos detectados en Observador, procesando con Firebase...');
            // A. Obtener el observador actual para tener la URL de la foto vieja
            // ⚠️ Asegúrate de que este método exista en tu servicio, o usa Usuario.findById(id)
            const observadorActual = await actualizarObservadorservice_1.default.obtenerObservadorPorId(id);
            if (!observadorActual) {
                res.status(404).json({
                    success: false,
                    message: 'Observador no encontrado para actualizar imagen'
                });
                return;
            }
            // B. Helper para procesar archivos (Subir nuevo / Borrar viejo)
            const procesarArchivo = async (nombreCampo, carpeta, urlActual) => {
                if (files?.[nombreCampo]?.[0]) {
                    console.log(`📤 Procesando archivo: ${nombreCampo}`);
                    // Borrar archivo viejo si existe en Firebase
                    if (urlActual) {
                        const pathViejo = firebase_service_1.FirebaseStorageService.obtenerPathDeUrl(urlActual);
                        if (pathViejo) {
                            await firebase_service_1.FirebaseStorageService.eliminarArchivo(pathViejo);
                        }
                    }
                    // Subir nuevo archivo
                    const resultado = await firebase_service_1.FirebaseStorageService.subirArchivo(files[nombreCampo][0].path, carpeta);
                    return resultado.url;
                }
                return null;
            };
            // C. Procesar Foto de Perfil
            const fotoNueva = await procesarArchivo('foto', 'observadores/fotos', // 📂 Carpeta específica para observadores
            observadorActual.datos_personales?.foto || '');
            if (fotoNueva) {
                if (!datosActualizar.datos_personales) {
                    datosActualizar.datos_personales = {};
                }
                datosActualizar.datos_personales.foto = fotoNueva;
            }
            // 📝 NOTA: Si el "documento_observador" fuera un archivo PDF/Imagen, 
            // agregarías aquí la lógica similar a la de los documentos del participante.
            console.log('✅ Archivos de Observador procesados en Firebase');
        }
        // -----------------------------------------------------------------------
        // FIN LÓGICA FIREBASE
        // -----------------------------------------------------------------------
        // Validar que hay datos para actualizar
        if (Object.keys(datosActualizar).length === 0) {
            res.status(400).json({
                success: false,
                message: "No se proporcionaron datos para actualizar el observador."
            });
            return;
        }
        // --- LÓGICA DE NORMALIZACIÓN DE SEXO/GÉNERO ---
        if (datosActualizar.datos_personales?.genero) {
            const genero = datosActualizar.datos_personales.genero.toLowerCase();
            if (genero === 'h' || genero === 'masculino') {
                datosActualizar.datos_personales.genero = 'masculino';
                datosActualizar.datos_personales.sexo = 'H';
            }
            else if (genero === 'm' || genero === 'femenino') {
                datosActualizar.datos_personales.genero = 'femenino';
                datosActualizar.datos_personales.sexo = 'M';
            }
        }
        if (datosActualizar.datos_personales?.sexo) {
            const sexo = datosActualizar.datos_personales.sexo.toUpperCase();
            if (sexo === 'H') {
                datosActualizar.datos_personales.genero = 'masculino';
                datosActualizar.datos_personales.sexo = 'H';
            }
            else if (sexo === 'M') {
                datosActualizar.datos_personales.genero = 'femenino';
                datosActualizar.datos_personales.sexo = 'M';
            }
        }
        // --- VALIDACIONES ---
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
                    message: 'El documento_observador debe ser una cadena no vacía'
                });
                return;
            }
        }
        if (datosActualizar.numero_licencia) {
            if (typeof datosActualizar.numero_licencia !== 'string' ||
                datosActualizar.numero_licencia.trim() === '') {
                res.status(400).json({
                    success: false,
                    message: 'El numero_licencia debe ser una cadena no vacía'
                });
                return;
            }
        }
        // --- LLAMADA AL SERVICIO ---
        const ObservadorActualizado = await actualizarObservadorservice_1.default.actualizarObservador(id, datosActualizar);
        if (!ObservadorActualizado) {
            res.status(404).json({
                success: false,
                message: 'Observador no encontrado'
            });
            return;
        }
        // Obtener sin contraseña
        const observadorRespuesta = actualizarObservadorservice_1.default.obtenerUsuarioSinContraseña(ObservadorActualizado);
        res.status(200).json({
            success: true,
            message: 'Observador actualizado exitosamente',
            data: observadorRespuesta
        });
    }
    catch (error) {
        console.error('Error al actualizar observador:', error);
        // Manejo de errores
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
