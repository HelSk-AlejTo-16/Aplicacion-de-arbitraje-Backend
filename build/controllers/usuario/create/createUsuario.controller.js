"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registrarArbitro = exports.registrarEntrenador = exports.registrarParticipante = exports.registrarObservador = exports.registrarOrganizador = exports.registrarUsuario = void 0;
const createUsuario_service_1 = __importDefault(require("../../../services/usuario/create/createUsuario.service"));
const firebase_service_1 = require("../../../services/firebase/firebase.service");
const registrarUsuario = async (req, res) => {
    try {
        const { tipo } = req.params;
        const datos = req.body.datos ? req.body.datos : req.body;
        // Validar tipo de usuario
        const tiposValidos = ['organizador', 'participante', 'entrenador', 'arbitro', 'observador'];
        if (!tiposValidos.includes(tipo)) {
            res.status(400).json({
                success: false,
                message: 'Tipo de usuario no válido'
            });
            return;
        }
        // Crear usuario usando el servicio unificado
        const nuevoUsuario = await createUsuario_service_1.default.crearUsuario({
            tipo: tipo,
            datos
        });
        // Obtener usuario sin contraseña para la respuesta
        const usuarioRespuesta = createUsuario_service_1.default.obtenerUsuarioSinContraseña(nuevoUsuario);
        res.status(201).json({
            success: true,
            message: `${tipo.charAt(0).toUpperCase() + tipo.slice(1)} registrado exitosamente`,
            data: usuarioRespuesta
        });
    }
    catch (error) {
        console.error('Error al registrar usuario:', error);
        // Manejo de errores común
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
                message: `Ya existe un registro con ese ${campo}`
            });
            return;
        }
        if (error.message.includes('Ya existe') || error.message.includes('requerido')) {
            res.status(400).json({
                success: false,
                message: error.message
            });
            return;
        }
        if (error.message.includes('edad') || error.message.includes('categoría') || error.message.includes('género')) {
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
exports.registrarUsuario = registrarUsuario;
// Controladores específicos
const registrarOrganizador = async (req, res) => {
    try {
        console.log('🟢 ORGANIZADOR - Inicio de Registro');
        let body = { ...req.body };
        if (body.datos && typeof body.datos === 'string') {
            try {
                const datosParseados = JSON.parse(body.datos);
                body = { ...body, ...datosParseados };
            }
            catch (e) {
                console.error('⚠️ Error parseando el campo "datos"', e);
            }
        }
        // Firebase Storage
        const files = (req.files || {});
        let urlFotoPerfil = '';
        let urlINE = '';
        const subirSiExiste = async (campo, carpeta) => {
            if (files && files[campo] && files[campo][0]) {
                const resultado = await firebase_service_1.FirebaseStorageService.subirArchivo(files[campo][0].path, carpeta);
                return resultado.url;
            }
            return null;
        };
        urlFotoPerfil = (await subirSiExiste('foto', 'organizadores/fotos')) || '';
        urlINE = (await subirSiExiste('ine', 'organizadores/documentos')) || '';
        // Función de búsqueda
        const encontrarValor = (rutasPosibles) => {
            for (const ruta of rutasPosibles) {
                if (body[ruta] !== undefined && body[ruta] !== null)
                    return body[ruta];
                const partes = ruta.split('.');
                let valorActual = body;
                let encontrado = true;
                for (const parte of partes) {
                    if (valorActual && typeof valorActual === 'object' && parte in valorActual) {
                        valorActual = valorActual[parte];
                    }
                    else {
                        encontrado = false;
                        break;
                    }
                }
                if (encontrado && valorActual !== undefined && valorActual !== null)
                    return valorActual;
            }
            return '';
        };
        // Reconstrucción
        req.body = {
            tipo: 'organizador',
            datos_personales: {
                nombre: encontrarValor(['datos_personales.nombre', 'nombre']),
                apellido_p: encontrarValor(['datos_personales.apellido_p', 'apellido_paterno', 'apellido_p']),
                apellido_m: encontrarValor(['datos_personales.apellido_m', 'apellido_materno', 'apellido_m']),
                fecha_nacimiento: encontrarValor(['datos_personales.fecha_nacimiento', 'fecha_nacimiento']),
                curp: encontrarValor(['datos_personales.curp', 'curp']),
                correo: encontrarValor(['datos_personales.correo', 'correo']),
                telefono: encontrarValor(['datos_personales.telefono', 'telefono']),
                sexo: encontrarValor(['datos_personales.sexo ', 'sexo']),
                foto: urlFotoPerfil || encontrarValor(['datos_personales.foto', 'foto']) || '',
                lugar_nacimiento: encontrarValor([
                    'datos_personales.lugar_nacimiento',
                    'lugar_nacimiento'
                ]) || '',
                lugar_residencia: {
                    cp: encontrarValor(['datos_personales.lugar_residencia.codigo_postal', 'lugar_residencia.cp', 'codigo_postal', 'cp']),
                    calle: encontrarValor(['datos_personales.lugar_residencia.calle', 'lugar_residencia.calle', 'calle']),
                    colonia: encontrarValor(['datos_personales.lugar_residencia.colonia', 'lugar_residencia.colonia', 'colonia']),
                    municipio: encontrarValor(['datos_personales.lugar_residencia.municipio', 'lugar_residencia.municipio', 'municipio']),
                    estado: encontrarValor(['datos_personales.lugar_residencia.estado', 'lugar_residencia.estado', 'estado']),
                    pais: encontrarValor(['datos_personales.lugar_residencia.pais', 'lugar_residencia.pais', 'pais']) || 'México'
                }
            },
            // ✅ DATOS_ORGANIZACION CON INE DENTRO
            datos_organizacion: {
                nombre_organizacion: encontrarValor(['datos_organizacion.nombre_organizacion', 'nombre_organizacion']),
                fecha_creacion_organizacion: encontrarValor(['datos_organizacion.fecha_creacion_organizacion', 'fecha_creacion_organizacion']) || new Date(),
                rfc: encontrarValor(['datos_organizacion.rfc', 'rfc']) || '',
                giro: encontrarValor(['datos_organizacion.giro', 'giro']) || '',
                telefono_empresa: encontrarValor(['datos_organizacion.telefono_empresa', 'telefono_empresa']) || '',
                pagina_web: encontrarValor(['datos_organizacion.pagina_web', 'pagina_web']) || '',
                redes_sociales: {
                    facebook: encontrarValor(['datos_organizacion.redes_sociales.facebook', 'redes_sociales.facebook', 'facebook']) || '',
                    twitter: encontrarValor(['datos_organizacion.redes_sociales.twitter', 'redes_sociales.twitter', 'twitter']) || '',
                    instagram: encontrarValor(['datos_organizacion.redes_sociales.instagram', 'redes_sociales.instagram', 'instagram']) || ''
                },
                ine: urlINE || encontrarValor(['datos_organizacion.ine', 'ine']) || '' // ✅ INE DENTRO
            },
            configuracion: {
                notificaciones_email: true,
                tema_oscuro: false,
                idioma: 'es'
            }
        };
        console.log('✅ Body reconstruido correctamente');
        console.log('📄 Datos Organización:', JSON.stringify(req.body.datos_organizacion, null, 2));
        req.params.tipo = 'organizador';
        await (0, exports.registrarUsuario)(req, res);
    }
    catch (error) {
        console.error('❌ Error en registrarOrganizador:', error);
        res.status(500).json({
            success: false,
            message: 'Error al procesar datos del organizador',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.registrarOrganizador = registrarOrganizador;
const registrarObservador = async (req, res) => {
    try {
        console.log('🟢 OBSERVADOR - Inicio de Registro');
        console.log('🔥 INPUT RAW (Multer):', JSON.stringify(req.body, null, 2));
        console.log('🕵️ DEBUG AUTH:', {
            user: req.user,
            usuario: req.usuario,
            headers: req.headers.authorization
        });
        // -----------------------------------------------------------------------
        // 🔥 PASO CRÍTICO 1: OBTENER EL ID DEL ORGANIZADOR LOGUEADO
        // -----------------------------------------------------------------------
        // Esto asume que tu middleware 'requireOrganizador' agrega el usuario a req
        // 1. OBTENER EL USUARIO LOGUEADO
        const organizadorLogueado = req.usuario || req.user;
        // 👇 CORRECCIÓN AQUÍ:
        // Validamos que exista el usuario y que tenga su clave de organización
        if (!organizadorLogueado || !organizadorLogueado.clave_organizacion) {
            console.log('❌ Fallo Auth: Usuario no encontrado o sin clave_organizacion');
            res.status(401).json({
                success: false,
                message: 'No se pudo identificar la organización del usuario logueado.'
            });
            return;
        }
        // 👇 CORRECCIÓN AQUÍ: Usamos la propiedad que SÍ existe en el token
        const idOrganizador = organizadorLogueado.clave_organizacion;
        console.log('🆔 ID Organizador detectado:', idOrganizador);
        console.log('🆔 ID Organizador detectado (Clave Organización):', idOrganizador);
        // -----------------------------------------------------------------------
        // 0. DIAGNÓSTICO DE ENTRADA (Manejo de FormData/JSON String)
        // -----------------------------------------------------------------------
        let body = JSON.parse(JSON.stringify(req.body));
        // Si envías un JSON stringificado en el campo 'datos' (opcional)
        if (body.datos && typeof body.datos === 'string') {
            try {
                console.log('📦 Detectado JSON stringificado en campo "datos", parseando...');
                const datosParseados = JSON.parse(body.datos);
                body = { ...body, ...datosParseados };
            }
            catch (e) {
                console.error('⚠️ Error parseando el campo "datos"', e);
            }
        }
        // -----------------------------------------------------------------------
        // 1. LÓGICA DE FIREBASE STORAGE (Subida de Foto)
        // -----------------------------------------------------------------------
        const files = (req.files || {});
        let urlFotoPerfil = '';
        const subirSiExiste = async (campo, carpeta) => {
            if (files && files[campo] && files[campo][0]) {
                console.log(`📤 Subiendo archivo real: ${campo}...`);
                const resultado = await firebase_service_1.FirebaseStorageService.subirArchivo(files[campo][0].path, carpeta);
                return resultado.url;
            }
            return null;
        };
        // 📸 Aquí subimos la foto a la carpeta 'observadores/fotos'
        urlFotoPerfil = (await subirSiExiste('foto', 'observadores/fotos')) || '';
        // -----------------------------------------------------------------------
        // 2. FUNCIÓN MAESTRA DE BÚSQUEDA DE DATOS
        // -----------------------------------------------------------------------
        const encontrarValor = (rutasPosibles) => {
            for (const ruta of rutasPosibles) {
                if (body[ruta] !== undefined && body[ruta] !== null)
                    return body[ruta];
                const partes = ruta.split('.');
                let valorActual = body;
                let encontrado = true;
                for (const parte of partes) {
                    if (valorActual && typeof valorActual === 'object' && parte in valorActual) {
                        valorActual = valorActual[parte];
                    }
                    else {
                        encontrado = false;
                        break;
                    }
                }
                if (encontrado && valorActual !== undefined && valorActual !== null)
                    return valorActual;
            }
            return '';
        };
        // Normalización de Sexo
        const sexoInput = encontrarValor(['datos_personales.sexo', 'datos_personales.genero', 'sexo', 'genero']);
        let sexoFinal = 'H'; // Valor por defecto
        if (sexoInput) {
            const s = sexoInput.toString().toLowerCase().trim();
            if (['femenino', 'mujer', 'f', 'woman'].includes(s))
                sexoFinal = 'M';
            else if (['masculino', 'hombre', 'h', 'man'].includes(s))
                sexoFinal = 'H';
        }
        // -----------------------------------------------------------------------
        // 3. RECONSTRUCCIÓN DEL BODY
        // -----------------------------------------------------------------------
        console.log('🔄 Reconstruyendo objeto final para Observador...');
        console.log('🔵 PRUEBA DE FUEGO - VERSIÓN NUEVA CARGADA 🔵');
        // Búsqueda robusta del CP para asegurar que se encuentre
        const cpEncontrado = encontrarValor([
            'datos_personales.lugar_residencia.cp',
            'datos_personales.lugar_residencia.codigo_postal',
            'lugar_residencia.cp',
            'cp'
        ]);
        req.body = {
            tipo: 'observador',
            // 🔥 PASO CRÍTICO 2: ASIGNAR LA CLAVE DE ORGANIZACIÓN
            clave_organizacion: idOrganizador,
            datos_personales: {
                nombre: encontrarValor(['datos_personales.nombre', 'nombre']),
                apellido_p: encontrarValor(['datos_personales.apellido_p', 'apellido_paterno', 'apellido_p']),
                apellido_m: encontrarValor(['datos_personales.apellido_m', 'apellido_materno', 'apellido_m']),
                fecha_nacimiento: encontrarValor(['datos_personales.fecha_nacimiento', 'fecha_nacimiento']),
                curp: encontrarValor(['datos_personales.curp', 'curp']),
                correo: encontrarValor(['datos_personales.correo', 'correo']),
                telefono: encontrarValor(['datos_personales.telefono', 'telefono']),
                sexo: encontrarValor(['datos_personales.sexo ', 'sexo']),
                // 📸 ASIGNACIÓN DE FOTO
                foto: urlFotoPerfil || encontrarValor(['datos_personales.foto', 'foto']) || '',
                // Contraseña (Opcional, si viene en el form)
                contraseña: encontrarValor(['datos_personales.contraseña', 'contraseña', 'password']),
                lugar_residencia: {
                    cp: cpEncontrado, // Asignamos el CP encontrado
                    codigo_postal: cpEncontrado, // Doble asignación por seguridad de esquema
                    calle: encontrarValor(['datos_personales.lugar_residencia.calle', 'lugar_residencia.calle', 'calle']),
                    colonia: encontrarValor(['datos_personales.lugar_residencia.colonia', 'lugar_residencia.colonia', 'colonia']),
                    municipio: encontrarValor(['datos_personales.lugar_residencia.municipio', 'lugar_residencia.municipio', 'municipio']),
                    estado: encontrarValor(['datos_personales.lugar_residencia.estado', 'lugar_residencia.estado', 'estado']),
                    pais: encontrarValor(['datos_personales.lugar_residencia.pais', 'lugar_residencia.pais', 'pais']) || 'México'
                }
            },
            configuracion: {
                notificaciones_email: true,
                tema_oscuro: false,
                idioma: 'es'
            },
        };
        console.log('✅ Body de Observador reconstruido correctamente');
        console.log('🔑 Clave Organización:', req.body.clave_organizacion);
        console.log('📸 URL Foto:', req.body.datos_personales.foto);
        // Llamada al servicio original
        req.params.tipo = 'observador';
        await (0, exports.registrarUsuario)(req, res);
    }
    catch (error) {
        console.error('❌ Error en registrarObservador:', error);
        res.status(500).json({
            success: false,
            message: 'Error al procesar datos del observador',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.registrarObservador = registrarObservador;
const registrarParticipante = async (req, res) => {
    try {
        console.log('🟢 PARTICIPANTE - Inicio de Registro Robusto');
        // -----------------------------------------------------------------------
        // 0. DIAGNÓSTICO DE ENTRADA
        // -----------------------------------------------------------------------
        let body = { ...req.body };
        if (body.datos && typeof body.datos === 'string') {
            try {
                console.log('📦 Detectado JSON stringificado en campo "datos", parseando...');
                const datosParseados = JSON.parse(body.datos);
                body = { ...body, ...datosParseados };
            }
            catch (e) {
                console.error('⚠️ Error parseando el campo "datos"', e);
            }
        }
        console.log('📨 Body recibido (Claves):', Object.keys(body));
        // -----------------------------------------------------------------------
        // 1. LÓGICA DE Firebase (Archivos reales)
        // -----------------------------------------------------------------------
        const files = (req.files || {});
        const urlsDocumentos = {};
        let urlFotoPerfil = '';
        const subirSiExiste = async (campo, carpeta) => {
            if (files && files[campo] && files[campo][0]) {
                console.log(`📤 Subiendo archivo real: ${campo}...`);
                const resultado = await firebase_service_1.FirebaseStorageService.subirArchivo(files[campo][0].path, carpeta);
                return resultado.url;
            }
            return null;
        };
        // Subida de archivos (si existen)
        urlFotoPerfil = (await subirSiExiste('foto', 'participantes/fotos')) || '';
        urlsDocumentos.permiso_tutor = await subirSiExiste('permiso_tutor', 'participantes/documentos');
        urlsDocumentos.ine_tutor = await subirSiExiste('ine_tutor', 'participantes/documentos');
        urlsDocumentos.acta_nacimiento = await subirSiExiste('acta_nacimiento', 'participantes/documentos');
        urlsDocumentos.boleta_calificacion = await subirSiExiste('boleta_calificacion', 'participantes/documentos');
        urlsDocumentos.RUA = await subirSiExiste('RUA', 'participantes/documentos');
        // -----------------------------------------------------------------------
        // 2. FUNCIÓN MAESTRA DE BÚSQUEDA DE DATOS
        // -----------------------------------------------------------------------
        const encontrarValor = (rutasPosibles) => {
            for (const ruta of rutasPosibles) {
                // 1. Intenta buscar por notación de puntos directa
                if (body[ruta] !== undefined && body[ruta] !== null)
                    return body[ruta];
                // 2. Intenta navegar el objeto
                const partes = ruta.split('.');
                let valorActual = body;
                let encontrado = true;
                for (const parte of partes) {
                    if (valorActual && typeof valorActual === 'object' && parte in valorActual) {
                        valorActual = valorActual[parte];
                    }
                    else {
                        encontrado = false;
                        break;
                    }
                }
                if (encontrado && valorActual !== undefined && valorActual !== null)
                    return valorActual;
            }
            return ''; // Si no encuentra nada, devuelve vacío
        };
        // Helper específico para Documentos (Prioridad: Archivo > JSON > Vacío)
        const getUrlDoc = (campo) => {
            // A. Si se subió archivo físico AHORA
            if (urlsDocumentos[campo])
                return urlsDocumentos[campo];
            // B. Si viene la URL en el JSON
            return encontrarValor([
                `datos_especificos.documentos.${campo}`,
                `documentos.${campo}`,
                campo
            ]);
        };
        // -----------------------------------------------------------------------
        // 3. RECONSTRUCCIÓN DEL BODY (ESTRUCTURA CORRECTA PARA EL SERVICIO)
        // -----------------------------------------------------------------------
        console.log('🔄 Reconstruyendo objeto final...');
        // Lógica Género
        const generoInput = encontrarValor(['datos_personales.sexo', 'datos_personales.genero', 'sexo', 'genero']);
        let sexoFinal = 'H'; // Valor por defecto
        if (generoInput) {
            const s = generoInput.toString().toLowerCase().trim();
            if (['femenino', 'mujer', 'f', 'woman'].includes(s)) {
                sexoFinal = 'M';
            }
            else if (['masculino', 'hombre', 'h', 'man'].includes(s)) {
                sexoFinal = 'H';
            }
        }
        console.log('🔍 DEBUG CONTROLLER - sexoFinal asignado:', sexoFinal); // ← AGREGAR
        // Lógica Categoría
        const idCategoria = encontrarValor(['datos_especificos.categoria.id_categoria', 'categoria.id_categoria', 'id_categoria']);
        const nombreCategoria = encontrarValor(['datos_especificos.categoria.nombre_categoria', 'categoria.nombre_categoria', 'nombre_categoria']);
        const parentesco = encontrarValor(['datos_especificos.datos_tutor.parentesco', 'datos_tutor.parentesco', 'datos_tutor_parentesco']);
        // 🎯 ESTRUCTURA CORRECTA: Sacamos documentos, datos_tutor y categoria a nivel raíz
        req.body = {
            tipo: 'participante',
            sexo: encontrarValor(['datos_personales.sexo ', 'sexo']),
            clave_organizacion: encontrarValor(['clave_organizacion']) || '',
            datos_personales: {
                nombre: encontrarValor(['datos_personales.nombre', 'nombre']),
                apellido_p: encontrarValor(['datos_personales.apellido_p', 'apellido_paterno', 'apellido_p']),
                apellido_m: encontrarValor(['datos_personales.apellido_m', 'apellido_materno', 'apellido_m']),
                fecha_nacimiento: encontrarValor(['datos_personales.fecha_nacimiento', 'fecha_nacimiento']),
                curp: encontrarValor(['datos_personales.curp', 'curp']),
                correo: encontrarValor(['datos_personales.correo', 'correo']),
                telefono: encontrarValor(['datos_personales.telefono', 'telefono']),
                sexo: encontrarValor(['datos_personales.sexo ', 'sexo']),
                lugar_nacimiento: encontrarValor(['datos_personales.lugar_nacimiento', 'lugar_nacimiento', 'municipio']),
                // Foto: Archivo > URL en JSON > Placeholder
                foto: urlFotoPerfil || encontrarValor(['datos_personales.foto', 'foto']) || 'base64_placeholder',
                lugar_residencia: {
                    cp: encontrarValor(['datos_personales.lugar_residencia.codigo_postal', 'lugar_residencia.cp', 'codigo_postal', 'cp']),
                    calle: encontrarValor(['datos_personales.lugar_residencia.calle', 'lugar_residencia.calle', 'calle']),
                    colonia: encontrarValor(['datos_personales.lugar_residencia.colonia', 'lugar_residencia.colonia', 'colonia']),
                    municipio: encontrarValor(['datos_personales.lugar_residencia.municipio', 'lugar_residencia.municipio', 'municipio']),
                    estado: encontrarValor(['datos_personales.lugar_residencia.estado', 'lugar_residencia.estado', 'estado']),
                    pais: encontrarValor(['datos_personales.lugar_residencia.pais', 'lugar_residencia.pais', 'pais']) || 'México'
                }
            },
            configuracion: {
                notificaciones_email: true,
                tema_oscuro: false,
                idioma: 'es'
            },
            // 🎯 DOCUMENTOS A NIVEL RAÍZ (el servicio busca datos.documentos)
            documentos: {
                permiso_tutor: getUrlDoc('permiso_tutor'),
                ine_tutor: getUrlDoc('ine_tutor'),
                acta_nacimiento: getUrlDoc('acta_nacimiento'),
                boleta_calificacion: getUrlDoc('boleta_calificacion'),
                RUA: getUrlDoc('RUA')
            },
            // 🎯 DATOS_TUTOR A NIVEL RAÍZ (el servicio busca datos.datos_tutor)
            datos_tutor: {
                nombre_completo: encontrarValor(['datos_especificos.datos_tutor.nombre_completo', 'datos_tutor.nombre_completo', 'datos_tutor_nombre_completo']),
                telefono: encontrarValor(['datos_especificos.datos_tutor.telefono', 'datos_tutor.telefono', 'datos_tutor_telefono']),
                correo: encontrarValor(['datos_especificos.datos_tutor.correo', 'datos_tutor.correo', 'datos_tutor_correo']),
                parentesco: parentesco ? parentesco.toLowerCase() : ''
            },
            // 🎯 CATEGORIA A NIVEL RAÍZ (CategoriaAutoService la buscará desde datos)
            categoria: idCategoria ? {
                id_categoria: idCategoria,
                nombre_categoria: nombreCategoria || ''
            } : null,
            configuracion_seguridad: {
                debe_cambiar_contraseña: true
            },
        };
        console.log('🔍 DEBUG CONTROLLER - req.body.datos_personales.sexo:', req.body.datos_personales.sexo);
        console.log('🔍 DEBUG CONTROLLER - req.body completo:', JSON.stringify(req.body, null, 2));
        console.log('✅ Body reconstruido correctamente');
        console.log('✅ Body reconstruido correctamente');
        console.log('📄 Documentos:', JSON.stringify(req.body.documentos, null, 2));
        console.log('👤 Datos tutor:', JSON.stringify(req.body.datos_tutor, null, 2));
        console.log('📊 Categoría:', JSON.stringify(req.body.categoria, null, 2));
        // Llamada al servicio original
        req.params.tipo = 'participante';
        await (0, exports.registrarUsuario)(req, res);
    }
    catch (error) {
        console.error('❌ Error en registrarParticipante:', error);
        res.status(500).json({
            success: false,
            message: 'Error al procesar datos del participante',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.registrarParticipante = registrarParticipante;
const registrarEntrenador = async (req, res) => {
    console.log('🔍 DEBUG CONTROLLER:');
    console.log('  - req.usuario:', req.usuario);
    console.log('  - Headers:', req.headers.authorization);
    try {
        // console.log('🟢 Entrenador - Inicio de Registro');
        // console.log('🔥 INPUT RAW (Multer):', JSON.stringify(req.body, null, 2));
        // console.log('🕵️ DEBUG AUTH:', {
        //   user: (req as any).user,
        //   usuario: (req as any).usuario,
        //   headers: req.headers.authorization
        // });
        // -----------------------------------------------------------------------
        // 🔥 PASO CRÍTICO 1: OBTENER EL ID DEL ORGANIZADOR LOGUEADO
        // -----------------------------------------------------------------------
        // Esto asume que tu middleware 'requireOrganizador' agrega el usuario a req
        // 1. OBTENER EL USUARIO LOGUEADO
        // const organizadorLogueado = (req as any).usuario || (req as any).user;
        // // 👇 CORRECCIÓN AQUÍ:
        // // Validamos que exista el usuario y que tenga su clave de organización
        // if (!organizadorLogueado || !organizadorLogueado.clave_organizacion) {
        //   console.log('❌ Fallo Auth: Usuario no encontrado o sin clave_organizacion');
        //   res.status(401).json({
        //     success: false,
        //     message: 'No se pudo identificar la organización del usuario logueado.'
        //   });
        //   return;
        // }
        // 👇 CORRECCIÓN AQUÍ: Usamos la propiedad que SÍ existe en el token
        // const idOrganizador = .clave_organizacion;
        // console.log('🆔 ID Organizador detectado:', idOrganizador);
        // console.log('🆔 ID Organizador detectado (Clave Organización):', idOrganizador);
        // -----------------------------------------------------------------------
        // 0. DIAGNÓSTICO DE ENTRADA (Manejo de FormData/JSON String)
        // -----------------------------------------------------------------------
        console.log("Hola");
        console.log(req.body);
        let body = JSON.parse(JSON.stringify(req.body));
        console.log("Hola");
        // Si envías un JSON stringificado en el campo 'datos' (opcional)
        if (body.datos && typeof body.datos === 'string') {
            try {
                console.log('📦 Detectado JSON stringificado en campo "datos", parseando...');
                const datosParseados = JSON.parse(body.datos);
                body = { ...body, ...datosParseados };
            }
            catch (e) {
                console.error('⚠️ Error parseando el campo "datos"', e);
            }
        }
        console.log("Adios");
        // -----------------------------------------------------------------------
        // 1. LÓGICA DE FIREBASE STORAGE (Subida de Foto)
        // -----------------------------------------------------------------------
        const files = (req.files || {});
        let urlFotoPerfil = '';
        const subirSiExiste = async (campo, carpeta) => {
            if (files && files[campo] && files[campo][0]) {
                console.log(`📤 Subiendo archivo real: ${campo}...`);
                const resultado = await firebase_service_1.FirebaseStorageService.subirArchivo(files[campo][0].path, carpeta);
                return resultado.url;
            }
            return null;
        };
        // 📸 Aquí subimos la foto a la carpeta 'entrenadores/fotos'
        urlFotoPerfil = (await subirSiExiste('foto', 'entrenadores/fotos')) || '';
        // -----------------------------------------------------------------------
        // 2. FUNCIÓN MAESTRA DE BÚSQUEDA DE DATOS
        // -----------------------------------------------------------------------
        const encontrarValor = (rutasPosibles) => {
            for (const ruta of rutasPosibles) {
                if (body[ruta] !== undefined && body[ruta] !== null)
                    return body[ruta];
                const partes = ruta.split('.');
                let valorActual = body;
                let encontrado = true;
                for (const parte of partes) {
                    if (valorActual && typeof valorActual === 'object' && parte in valorActual) {
                        valorActual = valorActual[parte];
                    }
                    else {
                        encontrado = false;
                        break;
                    }
                }
                if (encontrado && valorActual !== undefined && valorActual !== null)
                    return valorActual;
            }
            return '';
        };
        // Normalización de Sexo
        const sexoInput = encontrarValor(['datos_personales.sexo', 'datos_personales.genero', 'sexo', 'genero']);
        let sexoFinal = 'H'; // Valor por defecto
        if (sexoInput) {
            const s = sexoInput.toString().toLowerCase().trim();
            if (['femenino', 'mujer', 'f', 'woman'].includes(s))
                sexoFinal = 'M';
            else if (['masculino', 'hombre', 'h', 'man'].includes(s))
                sexoFinal = 'H';
        }
        // -----------------------------------------------------------------------
        // 3. RECONSTRUCCIÓN DEL BODY
        // -----------------------------------------------------------------------
        console.log('🔄 Reconstruyendo objeto final para Observador...');
        console.log('🔵 PRUEBA DE FUEGO - VERSIÓN NUEVA CARGADA 🔵');
        // Búsqueda robusta del CP para asegurar que se encuentre
        const cpEncontrado = encontrarValor([
            'datos_personales.lugar_residencia.cp',
            'datos_personales.lugar_residencia.codigo_postal',
            'lugar_residencia.cp',
            'cp'
        ]);
        console.log(req.body);
        req.body = {
            tipo: 'entrenador',
            // 🔥 PASO CRÍTICO 2: ASIGNAR LA CLAVE DE ORGANIZACIÓN
            clave_organizacion: encontrarValor(['clave_organizacion', 'clave_organizacion']),
            datos_personales: {
                nombre: encontrarValor(['datos_personales.nombre', 'nombre']),
                apellido_p: encontrarValor(['datos_personales.apellido_p', 'apellido_paterno', 'apellido_p']),
                apellido_m: encontrarValor(['datos_personales.apellido_m', 'apellido_materno', 'apellido_m']),
                fecha_nacimiento: encontrarValor(['datos_personales.fecha_nacimiento', 'fecha_nacimiento']),
                curp: encontrarValor(['datos_personales.curp', 'curp']),
                correo: encontrarValor(['datos_personales.correo', 'correo']),
                telefono: encontrarValor(['datos_personales.telefono', 'telefono']),
                sexo: encontrarValor(['datos_personales.sexo ', 'sexo']),
                // 📸 ASIGNACIÓN DE FOTO
                foto: urlFotoPerfil || encontrarValor(['datos_personales.foto', 'foto']) || '',
                // Contraseña (Opcional, si viene en el form)
                contraseña: encontrarValor(['datos_personales.contraseña', 'contraseña', 'password']),
                lugar_residencia: {
                    cp: cpEncontrado, // Asignamos el CP encontrado
                    codigo_postal: cpEncontrado, // Doble asignación por seguridad de esquema
                    calle: encontrarValor(['datos_personales.lugar_residencia.calle', 'lugar_residencia.calle', 'calle']),
                    colonia: encontrarValor(['datos_personales.lugar_residencia.colonia', 'lugar_residencia.colonia', 'colonia']),
                    municipio: encontrarValor(['datos_personales.lugar_residencia.municipio', 'lugar_residencia.municipio', 'municipio']),
                    estado: encontrarValor(['datos_personales.lugar_residencia.estado', 'lugar_residencia.estado', 'estado']),
                    pais: encontrarValor(['datos_personales.lugar_residencia.pais', 'lugar_residencia.pais', 'pais']) || 'México'
                }
            },
            certificaciones: {
                numero_licencia: encontrarValor(['datos_personales.certificaciones.numero_licencia', 'certificaciones.numero_licencia', 'numero_licencia']),
                documento_certificacion: encontrarValor(['datos_personales.certificaciones.documento_certificacion', 'certificaciones.documento_certificacion', 'documento_certificacion']),
                nivel: encontrarValor(['datos_personales.certificaciones.nivel', 'certificaciones.nivel', 'nivel']),
                especialidad: encontrarValor(['datos_personales.certificaciones.especialidad', 'certificaciones.especialidad', 'especialidad']),
                //Conducta entrenador.
            },
            equipos_asignados: [],
            configuracion: {
                notificaciones_email: true,
                tema_oscuro: false,
                idioma: 'es'
            },
        };
        console.log('✅ Body de Entrenador reconstruido correctamente');
        console.log('🔑 Clave Organización:', req.body.clave_organizacion);
        console.log('📸 URL Foto:', req.body.datos_personales.foto);
        // Llamada al servicio original
        req.params.tipo = 'entrenador';
        await (0, exports.registrarUsuario)(req, res);
    }
    catch (error) {
        console.error('❌ Error en registrarEntrenador:', error);
        res.status(500).json({
            success: false,
            message: 'Error al procesar datos del observador',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.registrarEntrenador = registrarEntrenador;
const registrarArbitro = async (req, res) => {
    try {
        console.log('🟢 ÁRBITRO - Inicio de Registro');
        console.log('🔥 INPUT RAW (Multer):', JSON.stringify(req.body, null, 2));
        console.log('🕵️ DEBUG AUTH:', {
            user: req.user,
            usuario: req.usuario,
            headers: req.headers.authorization,
            fullUser: JSON.stringify(req.usuario || req.user, null, 2)
        });
        // -----------------------------------------------------------------------
        // 🔥 PASO CRÍTICO 1: OBTENER EL ID DEL ORGANIZADOR LOGUEADO
        // -----------------------------------------------------------------------
        const organizadorLogueado = req.usuario || req.user;
        if (!organizadorLogueado || !organizadorLogueado.clave_organizacion) {
            console.log('❌ Fallo Auth: Usuario no encontrado o sin clave_organizacion');
            res.status(401).json({
                success: false,
                message: 'No se pudo identificar la organización del usuario logueado.'
            });
            return;
        }
        const idOrganizador = organizadorLogueado.clave_organizacion;
        console.log('🆔 ID Organizador detectado (Clave Organización):', idOrganizador);
        // -----------------------------------------------------------------------
        // 0. DIAGNÓSTICO DE ENTRADA (Manejo de FormData/JSON String)
        // -----------------------------------------------------------------------
        let body = JSON.parse(JSON.stringify(req.body));
        // Si envías un JSON stringificado en el campo 'datos' (opcional)
        if (body.datos && typeof body.datos === 'string') {
            try {
                console.log('📦 Detectado JSON stringificado en campo "datos", parseando...');
                const datosParseados = JSON.parse(body.datos);
                body = { ...body, ...datosParseados };
            }
            catch (e) {
                console.error('⚠️ Error parseando el campo "datos"', e);
            }
        }
        // -----------------------------------------------------------------------
        // 1. LÓGICA DE FIREBASE STORAGE (Subida de Documentos)
        // -----------------------------------------------------------------------
        const files = (req.files || {});
        let urlFotoArbitro = '';
        let urlDocumentoArbitro = '';
        const subirSiExiste = async (campo, carpeta) => {
            if (files && files[campo] && files[campo][0]) {
                console.log(`📤 Subiendo archivo real: ${campo}...`);
                const resultado = await firebase_service_1.FirebaseStorageService.subirArchivo(files[campo][0].path, carpeta);
                return resultado.url;
            }
            return null;
        };
        // 📸 Subir foto del árbitro
        urlFotoArbitro = (await subirSiExiste('foto', 'arbitros/fotos')) || '';
        // 📄 Subir documento de certificación/licencia
        urlDocumentoArbitro = (await subirSiExiste('documento_arbitro', 'arbitros/documentos')) || '';
        // -----------------------------------------------------------------------
        // 2. FUNCIÓN MAESTRA DE BÚSQUEDA DE DATOS
        // -----------------------------------------------------------------------
        const encontrarValor = (rutasPosibles) => {
            for (const ruta of rutasPosibles) {
                if (body[ruta] !== undefined && body[ruta] !== null)
                    return body[ruta];
                const partes = ruta.split('.');
                let valorActual = body;
                let encontrado = true;
                for (const parte of partes) {
                    if (valorActual && typeof valorActual === 'object' && parte in valorActual) {
                        valorActual = valorActual[parte];
                    }
                    else {
                        encontrado = false;
                        break;
                    }
                }
                if (encontrado && valorActual !== undefined && valorActual !== null)
                    return valorActual;
            }
            return '';
        };
        // Normalización de Sexo
        const sexoInput = encontrarValor(['datos_personales.sexo', 'datos_personales.genero', 'sexo', 'genero']);
        let sexoFinal = 'H';
        if (sexoInput) {
            const s = sexoInput.toString().toLowerCase().trim();
            if (['femenino', 'mujer', 'f', 'woman', "M"].includes(s))
                sexoFinal = 'M';
            else if (['masculino', 'hombre', 'h', 'man, "H'].includes(s))
                sexoFinal = 'H';
        }
        // -----------------------------------------------------------------------
        // 3. RECONSTRUCCIÓN DEL BODY
        // -----------------------------------------------------------------------
        console.log('🔄 Reconstruyendo objeto final para Árbitro...');
        // Búsqueda robusta del CP
        const cpEncontrado = encontrarValor([
            'datos_personales.lugar_residencia.cp',
            'datos_personales.lugar_residencia.codigo_postal',
            'lugar_residencia.cp',
            'cp'
        ]);
        // Extracción de estadísticas (si vienen)
        const estadisticas = {
            partidos_arbitrados: parseInt(encontrarValor([
                'estadisticas.partidos_arbitrados',
                'partidos_arbitrados'
            ])) || 0,
            valoracion_promedio: parseFloat(encontrarValor([
                'estadisticas.valoracion_promedio',
                'valoracion_promedio'
            ])) || 0,
            años_experiencia: parseInt(encontrarValor([
                'estadisticas.años_experiencia',
                'estadisticas.anos_experiencia',
                'años_experiencia',
                'anos_experiencia'
            ])) || 0
        };
        req.body = {
            tipo: 'arbitro',
            // 🔥 PASO CRÍTICO 2: ASIGNAR LA CLAVE DE ORGANIZACIÓN
            clave_organizacion: idOrganizador,
            datos_personales: {
                nombre: encontrarValor(['datos_personales.nombre', 'nombre']),
                apellido_p: encontrarValor(['datos_personales.apellido_p', 'apellido_paterno', 'apellido_p']),
                apellido_m: encontrarValor(['datos_personales.apellido_m', 'apellido_materno', 'apellido_m']),
                fecha_nacimiento: encontrarValor(['datos_personales.fecha_nacimiento', 'fecha_nacimiento']),
                curp: encontrarValor(['datos_personales.curp', 'curp']),
                correo: encontrarValor(['datos_personales.correo', 'correo']),
                telefono: encontrarValor(['datos_personales.telefono', 'telefono']),
                sexo: encontrarValor(['datos_personales.sexo ', 'sexo']),
                // 📸 ASIGNACIÓN DE FOTO
                foto: urlFotoArbitro || encontrarValor(['datos_personales.foto', 'foto']) || '',
                // Contraseña (Opcional, si viene en el form)
                contraseña: encontrarValor(['datos_personales.contraseña', 'contraseña', 'password']),
                lugar_residencia: {
                    cp: cpEncontrado,
                    codigo_postal: cpEncontrado,
                    calle: encontrarValor(['datos_personales.lugar_residencia.calle', 'lugar_residencia.calle', 'calle']),
                    colonia: encontrarValor(['datos_personales.lugar_residencia.colonia', 'lugar_residencia.colonia', 'colonia']),
                    municipio: encontrarValor(['datos_personales.lugar_residencia.municipio', 'lugar_residencia.municipio', 'municipio']),
                    estado: encontrarValor(['datos_personales.lugar_residencia.estado', 'lugar_residencia.estado', 'estado']),
                    pais: encontrarValor(['datos_personales.lugar_residencia.pais', 'lugar_residencia.pais', 'pais']) || 'México'
                }
            },
            // 🎯 DATOS ESPECÍFICOS DEL ÁRBITRO
            datos_especificos: {
                numero_licencia: encontrarValor([
                    'numero_licencia',
                    'licencia',
                    'datos_especificos.numero_licencia'
                ]),
                documento_arbitro: urlDocumentoArbitro || encontrarValor([
                    'documento_arbitro',
                    'datos_especificos.documento_arbitro',
                    'datos_personales.documento_arbitro'
                ]) || '',
                estadisticas: estadisticas,
                disponible: encontrarValor(['disponible', 'datos_especificos.disponible']) !== undefined
                    ? encontrarValor(['disponible', 'datos_especificos.disponible'])
                    : true,
            },
            configuracion: {
                notificaciones_email: true,
                tema_oscuro: false,
                idioma: 'es'
            }
        };
        console.log('✅ Body de Árbitro reconstruido correctamente');
        console.log('🔑 Clave Organización:', req.body.clave_organizacion);
        console.log('📸 URL Foto:', req.body.datos_personales.foto);
        console.log('📄 URL Documento:', req.body.documento_arbitro);
        console.log('🎫 Número Licencia:', req.body.numero_licencia);
        console.log('📊 Estadísticas:', req.body.estadisticas);
        // Llamada al servicio original
        req.params.tipo = 'arbitro';
        await (0, exports.registrarUsuario)(req, res);
    }
    catch (error) {
        console.error('❌ Error en registrarArbitro:', error);
        res.status(500).json({
            success: false,
            message: 'Error al procesar datos del árbitro',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.registrarArbitro = registrarArbitro;
