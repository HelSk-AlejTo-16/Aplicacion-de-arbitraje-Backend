"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.actualizarEntrenador = void 0;
const actualizarEntrenador_service_1 = __importDefault(require("../../../services/usuario/entrenador/actualizarEntrenador.service"));
const firebase_service_1 = require("../../../services/firebase/firebase.service");
const actualizarEntrenador = async (req, res) => {
    console.log('📦 BODY RECIBIDO:', req.body);
    try {
        const { id } = req.params;
        // -----------------------------------------------------------------------
        // 0. HELPER PARA BUSCAR VALORES
        // -----------------------------------------------------------------------
        let body = { ...req.body };
        const encontrarValor = (rutasPosibles) => {
            for (const ruta of rutasPosibles) {
                // Buscar primero en el nivel superior
                if (body[ruta] !== undefined && body[ruta] !== null) {
                    return body[ruta];
                }
                // Buscar en rutas anidadas (ej: "datos_personales.nombre")
                const partes = ruta.split('.');
                let valor = body;
                let encontrado = true;
                for (const parte of partes) {
                    if (valor && typeof valor === 'object' && parte in valor) {
                        valor = valor[parte];
                    }
                    else {
                        encontrado = false;
                        break;
                    }
                }
                if (encontrado && valor !== undefined && valor !== null) {
                    return valor;
                }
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
            const entrenadorActual = await actualizarEntrenador_service_1.default.obtenerEntrenadorPorId(id);
            if (!entrenadorActual) {
                res.status(404).json({
                    success: false,
                    message: 'Entrenador no encontrado'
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
            const fotoNueva = await procesarArchivo('foto', 'entrenadores/fotos', entrenadorActual.datos_personales?.foto || '');
            if (fotoNueva)
                archivosNuevos.foto = fotoNueva;
            // Documento de certificación
            const certificacionesActuales = entrenadorActual.datos_especificos?.certificaciones || {};
            const docCertificacionNuevo = await procesarArchivo('documento_certificacion', 'entrenadores/certificaciones', certificacionesActuales.documento_certificacion || '');
            if (docCertificacionNuevo) {
                if (!archivosNuevos.certificaciones)
                    archivosNuevos.certificaciones = {};
                archivosNuevos.certificaciones.documento_certificacion = docCertificacionNuevo;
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
        const contraseña = encontrarValor(['contraseña', 'datos_personales.contraseña']);
        if (contraseña !== undefined)
            datosPersonales.contraseña = contraseña;
        const telefono = encontrarValor(['telefono', 'datos_personales.telefono']);
        if (telefono !== undefined)
            datosPersonales.telefono = telefono;
        const lugar_nacimiento = encontrarValor(['lugar_nacimiento', 'datos_personales.lugar_nacimiento']);
        if (lugar_nacimiento !== undefined)
            datosPersonales.lugar_nacimiento = lugar_nacimiento;
        // SEXO (normalizado)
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
        // FOTO (de archivo o del body)
        if (archivosNuevos.foto) {
            datosPersonales.foto = archivosNuevos.foto;
        }
        else {
            const foto = encontrarValor(['foto', 'datos_personales.foto']);
            if (foto !== undefined)
                datosPersonales.foto = foto;
        }
        // LUGAR DE RESIDENCIA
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
        // 2.2 CERTIFICACIONES
        const certificaciones = {};
        const numero_licencia = encontrarValor(['numero_licencia', 'certificaciones.numero_licencia']);
        if (numero_licencia !== undefined)
            certificaciones.numero_licencia = numero_licencia;
        const nivel = encontrarValor(['nivel', 'certificaciones.nivel']);
        if (nivel !== undefined)
            certificaciones.nivel = nivel;
        const especialidad = encontrarValor(['especialidad', 'certificaciones.especialidad']);
        if (especialidad !== undefined)
            certificaciones.especialidad = especialidad;
        // Documento de certificación (de archivo o del body)
        if (archivosNuevos.certificaciones?.documento_certificacion) {
            certificaciones.documento_certificacion = archivosNuevos.certificaciones.documento_certificacion;
        }
        else {
            const doc_cert = encontrarValor(['documento_certificacion', 'certificaciones.documento_certificacion']);
            if (doc_cert !== undefined)
                certificaciones.documento_certificacion = doc_cert;
        }
        if (Object.keys(certificaciones).length > 0) {
            if (!datosActualizar.datos_especificos) {
                datosActualizar.datos_especificos = {};
            }
            datosActualizar.datos_especificos.certificaciones = certificaciones;
        }
        // 2.3 EQUIPOS ASIGNADOS
        const equipos = encontrarValor(['equipos_asignados']);
        if (equipos !== undefined) {
            if (Array.isArray(equipos)) {
                if (!datosActualizar.datos_especificos) {
                    datosActualizar.datos_especificos = {};
                }
                datosActualizar.datos_especificos.equipos_asignados = equipos;
            }
            else {
                res.status(400).json({
                    success: false,
                    message: 'equipos_asignados debe ser un array'
                });
                return;
            }
        }
        // 2.4 CONFIGURACIÓN
        const configuracion = {};
        const notificaciones_email = encontrarValor(['notificaciones_email', 'configuracion.notificaciones_email']);
        if (notificaciones_email !== undefined)
            configuracion.notificaciones_email = notificaciones_email;
        const tema_oscuro = encontrarValor(['tema_oscuro', 'configuracion.tema_oscuro']);
        if (tema_oscuro !== undefined)
            configuracion.tema_oscuro = tema_oscuro;
        const idioma = encontrarValor(['idioma', 'configuracion.idioma']);
        if (idioma !== undefined)
            configuracion.idioma = idioma;
        if (Object.keys(configuracion).length > 0) {
            datosActualizar.configuracion = configuracion;
        }
        // 2.5 ESTADO DE ACTIVIDAD
        const estadoActividad = encontrarValor(['estado_actividad', 'estado_usuario', 'estado']);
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
                message: 'No se proporcionaron datos para actualizar el entrenador.'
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
        const entrenadorActualizado = await actualizarEntrenador_service_1.default.actualizarEntrenador(id, datosActualizar);
        if (!entrenadorActualizado) {
            res.status(404).json({
                success: false,
                message: 'Entrenador no encontrado'
            });
            return;
        }
        const entrenadorRespuesta = actualizarEntrenador_service_1.default.obtenerUsuarioSinContraseña(entrenadorActualizado);
        res.status(200).json({
            success: true,
            message: 'Entrenador actualizado exitosamente',
            data: entrenadorRespuesta
        });
    }
    catch (error) {
        console.error('Error al actualizar entrenador:', error);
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
exports.actualizarEntrenador = actualizarEntrenador;
