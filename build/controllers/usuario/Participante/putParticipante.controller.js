"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.actualizarParticipante = void 0;
const actualizarJugador_Service_1 = __importDefault(require("../../../services/usuario/participante/update/actualizarJugador.Service"));
const firebase_service_1 = require("../../../services/firebase/firebase.service"); // 🎯 NUEVO
const actualizarParticipante = async (req, res) => {
    try {
        const { id } = req.params;
        let datosActualizar = req.body;
        // -----------------------------------------------------------------------
        // 🎯 NUEVO: MANEJAR ARCHIVOS DE FIREBASE STORAGE (si existen)
        // -----------------------------------------------------------------------
        const files = (req.files || {});
        // Solo procesar archivos SI hay archivos en el request
        if (Object.keys(files).length > 0) {
            console.log('📤 Archivos detectados, procesando con Firebase...');
            // Obtener participante actual para saber qué archivos borrar
            const participanteActual = await actualizarJugador_Service_1.default.obtenerParticipantePorId(id);
            if (!participanteActual) {
                res.status(404).json({
                    success: false,
                    message: 'Participante no encontrado'
                });
                return;
            }
            // Helper para procesar cada archivo
            const procesarArchivo = async (nombreCampo, carpeta, urlActual) => {
                if (files?.[nombreCampo]?.[0]) {
                    console.log(`📤 Procesando: ${nombreCampo}`);
                    // Borrar archivo viejo si existe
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
                return null; // No hay archivo nuevo
            };
            // Procesar foto de perfil
            const fotoNueva = await procesarArchivo('foto', 'participantes/fotos', participanteActual.datos_personales?.foto || '');
            if (fotoNueva) {
                if (!datosActualizar.datos_personales) {
                    datosActualizar.datos_personales = {};
                }
                datosActualizar.datos_personales.foto = fotoNueva;
            }
            // Procesar documentos
            const docsActuales = participanteActual.datos_especificos?.documentos || {};
            const documentosNuevos = {};
            const permisoNuevo = await procesarArchivo('permiso_tutor', 'participantes/documentos', docsActuales.permiso_tutor || '');
            if (permisoNuevo)
                documentosNuevos.permiso_tutor = permisoNuevo;
            const ineNuevo = await procesarArchivo('ine_tutor', 'participantes/documentos', docsActuales.ine_tutor || '');
            if (ineNuevo)
                documentosNuevos.ine_tutor = ineNuevo;
            const actaNueva = await procesarArchivo('acta_nacimiento', 'participantes/documentos', docsActuales.acta_nacimiento || '');
            if (actaNueva)
                documentosNuevos.acta_nacimiento = actaNueva;
            const boletaNueva = await procesarArchivo('boleta_calificacion', 'participantes/documentos', docsActuales.boleta_calificacion || '');
            if (boletaNueva)
                documentosNuevos.boleta_calificacion = boletaNueva;
            const ruaNuevo = await procesarArchivo('RUA', 'participantes/documentos', docsActuales.RUA || '');
            if (ruaNuevo)
                documentosNuevos.RUA = ruaNuevo;
            // Agregar documentos actualizados a datosActualizar
            if (Object.keys(documentosNuevos).length > 0) {
                datosActualizar.documentos = {
                    ...(datosActualizar.documentos || {}),
                    ...documentosNuevos
                };
            }
            console.log('✅ Archivos procesados en Firebase');
        }
        // -----------------------------------------------------------------------
        // FIN NUEVO
        // -----------------------------------------------------------------------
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
        // Validar que hay datos para actualizar
        console.log(req.body);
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
        console.log(datosActualizar);
        const ArbitroActualizado = await actualizarJugador_Service_1.default.actualizarParticipante(id, datosActualizar);
        if (!ArbitroActualizado) {
            res.status(404).json({
                success: false,
                message: 'Árbitro no encontrado'
            });
            return;
        }
        //obtener sin contraseña
        const arbitroRespuesta = actualizarJugador_Service_1.default.obtenerUsuarioSinContraseña(ArbitroActualizado);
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
exports.actualizarParticipante = actualizarParticipante;
