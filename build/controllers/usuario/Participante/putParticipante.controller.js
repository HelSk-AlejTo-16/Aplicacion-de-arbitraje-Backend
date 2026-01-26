"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.actualizarParticipante = void 0;
const actualizarJugador_Service_1 = __importDefault(require("../../../services/usuario/participante/update/actualizarJugador.Service"));
const firebase_service_1 = require("../../../services/firebase/firebase.service");
const actualizarParticipante = async (req, res) => {
    try {
        const { id } = req.params;
        // -----------------------------------------------------------------------
        // 0. HELPER PARA BUSCAR VALORES
        // -----------------------------------------------------------------------
        let body = { ...req.body };
        const encontrarValor = (rutasPosibles) => {
            for (const ruta of rutasPosibles) {
                if (body[ruta] !== undefined && body[ruta] !== null)
                    return body[ruta];
            }
            return undefined;
        };
        // -----------------------------------------------------------------------
        // 1. FIREBASE STORAGE (Procesar archivos PRIMERO)
        // -----------------------------------------------------------------------
        const files = (req.files || {});
        const archivosNuevos = {};
        if (Object.keys(files).length > 0) {
            console.log('📤 Archivos detectados, procesando con Firebase...');
            const participanteActual = await actualizarJugador_Service_1.default.obtenerParticipantePorId(id);
            if (!participanteActual) {
                res.status(404).json({
                    success: false,
                    message: 'Participante no encontrado'
                });
                return;
            }
            // Helper para procesar archivo
            const procesarArchivo = async (nombreCampo, carpeta, urlActual) => {
                if (files?.[nombreCampo]?.[0]) {
                    console.log(`📤 Procesando: ${nombreCampo}`);
                    if (urlActual) {
                        const pathViejo = firebase_service_1.FirebaseStorageService.obtenerPathDeUrl(urlActual);
                        if (pathViejo) {
                            await firebase_service_1.FirebaseStorageService.eliminarArchivo(pathViejo);
                        }
                    }
                    const resultado = await firebase_service_1.FirebaseStorageService.subirArchivo(files[nombreCampo][0].path, carpeta);
                    return resultado.url;
                }
                return null;
            };
            // Foto de perfil
            const fotoNueva = await procesarArchivo('foto', 'participantes/fotos', participanteActual.datos_personales?.foto || '');
            if (fotoNueva)
                archivosNuevos.foto = fotoNueva;
            // Documentos
            const docsActuales = participanteActual.datos_especificos?.documentos || {};
            const permisoNuevo = await procesarArchivo('permiso_tutor', 'participantes/documentos', docsActuales.permiso_tutor || '');
            if (permisoNuevo) {
                if (!archivosNuevos.documentos)
                    archivosNuevos.documentos = {};
                archivosNuevos.documentos.permiso_tutor = permisoNuevo;
            }
            const ineNuevo = await procesarArchivo('ine_tutor', 'participantes/documentos', docsActuales.ine_tutor || '');
            if (ineNuevo) {
                if (!archivosNuevos.documentos)
                    archivosNuevos.documentos = {};
                archivosNuevos.documentos.ine_tutor = ineNuevo;
            }
            const actaNueva = await procesarArchivo('acta_nacimiento', 'participantes/documentos', docsActuales.acta_nacimiento || '');
            if (actaNueva) {
                if (!archivosNuevos.documentos)
                    archivosNuevos.documentos = {};
                archivosNuevos.documentos.acta_nacimiento = actaNueva;
            }
            const boletaNueva = await procesarArchivo('boleta_calificacion', 'participantes/documentos', docsActuales.boleta_calificacion || '');
            if (boletaNueva) {
                if (!archivosNuevos.documentos)
                    archivosNuevos.documentos = {};
                archivosNuevos.documentos.boleta_calificacion = boletaNueva;
            }
            const ruaNuevo = await procesarArchivo('RUA', 'participantes/documentos', docsActuales.RUA || '');
            if (ruaNuevo) {
                if (!archivosNuevos.documentos)
                    archivosNuevos.documentos = {};
                archivosNuevos.documentos.RUA = ruaNuevo;
            }
            console.log('✅ Archivos procesados en Firebase');
        }
        // -----------------------------------------------------------------------
        // 2. ESTRUCTURAR DATOS CORRECTAMENTE
        // -----------------------------------------------------------------------
        const datosActualizar = {};
        // 2.1 DATOS PERSONALES
        const datosPersonales = {};
        const nombre = encontrarValor(['nombre', 'datos_personales.nombre']);
        if (nombre !== undefined)
            datosPersonales.nombre = nombre;
        const apellido_p = encontrarValor(['apellido_paterno', 'apellido_p', 'datos_personales.apellido_p']);
        if (apellido_p !== undefined)
            datosPersonales.apellido_p = apellido_p;
        const apellido_m = encontrarValor(['apellido_materno', 'apellido_m', 'datos_personales.apellido_m']);
        if (apellido_m !== undefined)
            datosPersonales.apellido_m = apellido_m;
        const fecha_nacimiento = encontrarValor(['fecha_nacimiento', 'datos_personales.fecha_nacimiento']);
        if (fecha_nacimiento !== undefined)
            datosPersonales.fecha_nacimiento = fecha_nacimiento;
        const curp = encontrarValor(['curp', 'datos_personales.curp']);
        if (curp !== undefined)
            datosPersonales.curp = curp;
        const correo = encontrarValor(['correo', 'datos_personales.correo']);
        if (correo !== undefined)
            datosPersonales.correo = correo;
        const telefono = encontrarValor(['telefono', 'datos_personales.telefono']);
        if (telefono !== undefined)
            datosPersonales.telefono = telefono;
        const lugar_nacimiento = encontrarValor(['lugar_nacimiento', 'datos_personales.lugar_nacimiento']);
        if (lugar_nacimiento !== undefined)
            datosPersonales.lugar_nacimiento = lugar_nacimiento;
        // 🔥 SEXO (normalizado)
        const sexoInput = encontrarValor(['sexo', 'datos_personales.sexo']);
        if (sexoInput !== undefined) {
            const s = sexoInput.toString().toLowerCase().trim();
            if (['h', 'hombre', 'masculino', 'man'].includes(s)) {
                datosPersonales.sexo = 'H';
            }
            else if (['m', 'mujer', 'femenino', 'f', 'woman'].includes(s)) {
                datosPersonales.sexo = 'M';
            }
            else {
                res.status(400).json({
                    success: false,
                    message: 'El sexo debe ser: H (Hombre), M (Mujer) o F (Femenino)'
                });
                return;
            }
        }
        // 🔥 FOTO (de archivo o del body)
        if (archivosNuevos.foto) {
            datosPersonales.foto = archivosNuevos.foto;
        }
        else {
            const foto = encontrarValor(['foto', 'datos_personales.foto']);
            if (foto !== undefined)
                datosPersonales.foto = foto;
        }
        // 🎯 LUGAR DE RESIDENCIA (aquí va el estado GEOGRÁFICO)
        const lugarResidencia = {};
        const cp = encontrarValor(['cp', 'codigo_postal', 'datos_personales.lugar_residencia.cp']);
        if (cp !== undefined)
            lugarResidencia.cp = cp;
        const calle = encontrarValor(['calle', 'datos_personales.lugar_residencia.calle']);
        if (calle !== undefined)
            lugarResidencia.calle = calle;
        const colonia = encontrarValor(['colonia', 'datos_personales.lugar_residencia.colonia']);
        if (colonia !== undefined)
            lugarResidencia.colonia = colonia;
        const municipio = encontrarValor(['municipio', 'datos_personales.lugar_residencia.municipio']);
        if (municipio !== undefined)
            lugarResidencia.municipio = municipio;
        const estadoGeo = encontrarValor(['estado', 'datos_personales.lugar_residencia.estado']);
        if (estadoGeo !== undefined)
            lugarResidencia.estado = estadoGeo;
        const pais = encontrarValor(['pais', 'datos_personales.lugar_residencia.pais']);
        if (pais !== undefined)
            lugarResidencia.pais = pais;
        if (Object.keys(lugarResidencia).length > 0) {
            datosPersonales.lugar_residencia = lugarResidencia;
        }
        if (Object.keys(datosPersonales).length > 0) {
            datosActualizar.datos_personales = datosPersonales;
        }
        // 2.2 DATOS DEL TUTOR
        const datosTutor = {};
        const tutor_nombre = encontrarValor(['datos_tutor_nombre_completo', 'datos_tutor.nombre_completo']);
        if (tutor_nombre !== undefined)
            datosTutor.nombre_completo = tutor_nombre;
        const tutor_telefono = encontrarValor(['datos_tutor_telefono', 'datos_tutor.telefono']);
        if (tutor_telefono !== undefined)
            datosTutor.telefono = tutor_telefono;
        const tutor_correo = encontrarValor(['datos_tutor_correo', 'datos_tutor.correo']);
        if (tutor_correo !== undefined)
            datosTutor.correo = tutor_correo;
        const tutor_parentesco = encontrarValor(['datos_tutor_parentesco', 'datos_tutor.parentesco']);
        if (tutor_parentesco !== undefined)
            datosTutor.parentesco = tutor_parentesco.toLowerCase();
        if (Object.keys(datosTutor).length > 0) {
            datosActualizar.datos_tutor = datosTutor;
        }
        // 2.3 DOCUMENTOS (de archivos o del body)
        if (archivosNuevos.documentos) {
            datosActualizar.documentos = {
                ...(body.documentos || {}),
                ...archivosNuevos.documentos
            };
        }
        else if (body.documentos) {
            datosActualizar.documentos = body.documentos;
        }
        // 2.4 CATEGORÍA
        const categoria = {};
        const id_categoria = encontrarValor(['id_categoria', 'categoria.id_categoria']);
        if (id_categoria !== undefined)
            categoria.id_categoria = id_categoria;
        const nombre_categoria = encontrarValor(['nombre_categoria', 'categoria.nombre_categoria']);
        if (nombre_categoria !== undefined)
            categoria.nombre_categoria = nombre_categoria;
        if (Object.keys(categoria).length > 0) {
            datosActualizar.categoria = categoria;
        }
        // 2.5 ESTADO DE ACTIVIDAD (si viene explícitamente como 'estado_actividad')
        const estadoActividad = encontrarValor(['estado_actividad', 'estado_usuario']);
        if (estadoActividad !== undefined) {
            if (['activo', 'inactivo', 'suspendido'].includes(estadoActividad)) {
                datosActualizar.estado = estadoActividad;
            }
        }
        console.log('🔍 DEBUG - Datos estructurados:', JSON.stringify(datosActualizar, null, 2));
        // -----------------------------------------------------------------------
        // 3. VALIDACIONES
        // -----------------------------------------------------------------------
        if (Object.keys(datosActualizar).length === 0) {
            res.status(400).json({
                success: false,
                message: 'No se proporcionaron datos para actualizar'
            });
            return;
        }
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
        // -----------------------------------------------------------------------
        // 4. ACTUALIZAR
        // -----------------------------------------------------------------------
        const participanteActualizado = await actualizarJugador_Service_1.default.actualizarParticipante(id, datosActualizar);
        if (!participanteActualizado) {
            res.status(404).json({
                success: false,
                message: 'Participante no encontrado'
            });
            return;
        }
        const participanteRespuesta = actualizarJugador_Service_1.default.obtenerUsuarioSinContraseña(participanteActualizado);
        res.status(200).json({
            success: true,
            message: 'Participante actualizado exitosamente',
            data: participanteRespuesta
        });
    }
    catch (error) {
        console.error('Error al actualizar participante:', error);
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
            error.message.includes('inválido') ||
            error.message.includes('CURP')) {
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
