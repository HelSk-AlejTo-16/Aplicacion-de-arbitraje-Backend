"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registrarArbitro = exports.registrarEntrenador = exports.registrarParticipante = exports.registrarObservador = exports.registrarOrganizador = exports.registrarUsuario = void 0;
const createUsuario_service_1 = __importDefault(require("../../../services/usuario/create/createUsuario.service"));
const firebase_service_1 = require("../../../services/firebase/firebase.service");
// ─────────────────────────────────────────────────────────────
// HELPER: Clasificar errores y devolver respuesta apropiada
// ─────────────────────────────────────────────────────────────
const handleError = (res, error) => {
    const msg = error?.message || '';
    // ── Duplicados ──────────────────────────────────────────
    if (msg.includes('Ya existe un usuario con ese correo')) {
        res.status(409).json({ success: false, message: 'El correo electrónico ya está registrado.' });
        return;
    }
    if (msg.includes('Ya existe un usuario con ese CURP')) {
        res.status(409).json({ success: false, message: 'El CURP ya está registrado en el sistema.' });
        return;
    }
    if (error.code === 11000) {
        const campo = Object.keys(error.keyPattern || {})[0] ?? 'campo';
        res.status(409).json({ success: false, message: `Ya existe un registro con ese ${campo}.` });
        return;
    }
    // ── CURP ────────────────────────────────────────────────
    if (msg.includes('CURP inválido') || msg.includes('formato del CURP')) {
        res.status(400).json({ success: false, message: msg });
        return;
    }
    // ── Categoría / edad / género ───────────────────────────
    if (msg.includes('categoría') || msg.includes('categoria')) {
        res.status(400).json({ success: false, message: msg });
        return;
    }
    if (msg.includes('edad')) {
        res.status(400).json({ success: false, message: msg });
        return;
    }
    if (msg.includes('género') || msg.includes('genero') || msg.includes('sexo')) {
        res.status(400).json({ success: false, message: msg });
        return;
    }
    // ── Campos requeridos / validación ──────────────────────
    if (msg.includes('requerido') || msg.includes('obligatorio')) {
        res.status(400).json({ success: false, message: msg });
        return;
    }
    if (error.name === 'ValidationError') {
        const errores = Object.values(error.errors).map((e) => e.message);
        res.status(400).json({ success: false, message: 'Error de validación.', errores });
        return;
    }
    // ── Organización ─────────────────────────────────────────
    if (msg.includes('clave_organizacion') || msg.includes('organización')) {
        res.status(400).json({ success: false, message: msg });
        return;
    }
    // ── No encontrado ────────────────────────────────────────
    if (msg.includes('no encontrado') || msg.includes('not found')) {
        res.status(404).json({ success: false, message: msg });
        return;
    }
    // ── Firebase / archivos ──────────────────────────────────
    if (msg.toLowerCase().includes('firebase') || msg.toLowerCase().includes('storage') || msg.toLowerCase().includes('archivo')) {
        res.status(500).json({ success: false, message: 'Error al procesar los archivos adjuntos. Intenta nuevamente.' });
        return;
    }
    // ── Error genérico ───────────────────────────────────────
    res.status(500).json({
        success: false,
        message: 'Error interno del servidor. Por favor intenta más tarde.',
        error: process.env.NODE_ENV === 'development' ? msg : undefined,
    });
};
// ─────────────────────────────────────────────────────────────
// CONTROLADOR BASE
// ─────────────────────────────────────────────────────────────
const registrarUsuario = async (req, res) => {
    try {
        const { tipo } = req.params;
        const datos = req.body.datos ? req.body.datos : req.body;
        const tiposValidos = ['organizador', 'participante', 'entrenador', 'arbitro', 'observador'];
        if (!tiposValidos.includes(tipo)) {
            res.status(400).json({ success: false, message: 'Tipo de usuario no válido.' });
            return;
        }
        const nuevoUsuario = await createUsuario_service_1.default.crearUsuario({ tipo: tipo, datos });
        const usuarioRespuesta = createUsuario_service_1.default.obtenerUsuarioSinContraseña(nuevoUsuario);
        res.status(201).json({
            success: true,
            message: `${tipo.charAt(0).toUpperCase() + tipo.slice(1)} registrado exitosamente.`,
            data: usuarioRespuesta,
        });
    }
    catch (error) {
        handleError(res, error);
    }
};
exports.registrarUsuario = registrarUsuario;
// ─────────────────────────────────────────────────────────────
// ORGANIZADOR
// ─────────────────────────────────────────────────────────────
const registrarOrganizador = async (req, res) => {
    try {
        let body = { ...req.body };
        if (body.datos && typeof body.datos === 'string') {
            try {
                const datosParseados = JSON.parse(body.datos);
                body = { ...body, ...datosParseados };
            }
            catch {
                res.status(400).json({ success: false, message: 'El campo "datos" contiene un JSON inválido.' });
                return;
            }
        }
        const files = (req.files || {});
        const subirSiExiste = async (campo, carpeta) => {
            if (files[campo]?.[0]) {
                const resultado = await firebase_service_1.FirebaseStorageService.subirArchivo(files[campo][0].path, carpeta);
                return resultado.url;
            }
            return null;
        };
        const urlFotoPerfil = (await subirSiExiste('foto', 'organizadores/fotos')) || '';
        const urlINE = (await subirSiExiste('ine', 'organizadores/documentos')) || '';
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
                sexo: encontrarValor(['datos_personales.sexo', 'sexo']),
                foto: urlFotoPerfil || encontrarValor(['datos_personales.foto', 'foto']) || '',
                lugar_nacimiento: encontrarValor(['datos_personales.lugar_nacimiento', 'lugar_nacimiento']) || '',
                lugar_residencia: {
                    cp: encontrarValor(['datos_personales.lugar_residencia.codigo_postal', 'lugar_residencia.cp', 'cp']),
                    calle: encontrarValor(['datos_personales.lugar_residencia.calle', 'lugar_residencia.calle', 'calle']),
                    colonia: encontrarValor(['datos_personales.lugar_residencia.colonia', 'lugar_residencia.colonia', 'colonia']),
                    municipio: encontrarValor(['datos_personales.lugar_residencia.municipio', 'lugar_residencia.municipio', 'municipio']),
                    estado: encontrarValor(['datos_personales.lugar_residencia.estado', 'lugar_residencia.estado', 'estado']),
                    pais: encontrarValor(['datos_personales.lugar_residencia.pais', 'lugar_residencia.pais', 'pais']) || 'México',
                },
            },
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
                    instagram: encontrarValor(['datos_organizacion.redes_sociales.instagram', 'redes_sociales.instagram', 'instagram']) || '',
                },
                ine: urlINE || encontrarValor(['datos_organizacion.ine', 'ine']) || '',
            },
            configuracion: { notificaciones_email: true, tema_oscuro: false, idioma: 'es' },
        };
        req.params.tipo = 'organizador';
        await (0, exports.registrarUsuario)(req, res);
    }
    catch (error) {
        handleError(res, error);
    }
};
exports.registrarOrganizador = registrarOrganizador;
// ─────────────────────────────────────────────────────────────
// OBSERVADOR
// ─────────────────────────────────────────────────────────────
const registrarObservador = async (req, res) => {
    try {
        const organizadorLogueado = req.usuario || req.user;
        if (!organizadorLogueado?.clave_organizacion) {
            res.status(401).json({ success: false, message: 'No se pudo identificar la organización del usuario logueado.' });
            return;
        }
        const idOrganizador = organizadorLogueado.clave_organizacion;
        let body = JSON.parse(JSON.stringify(req.body));
        if (body.datos && typeof body.datos === 'string') {
            try {
                body = { ...body, ...JSON.parse(body.datos) };
            }
            catch {
                res.status(400).json({ success: false, message: 'El campo "datos" contiene un JSON inválido.' });
                return;
            }
        }
        const files = (req.files || {});
        const subirSiExiste = async (campo, carpeta) => {
            if (files[campo]?.[0]) {
                const resultado = await firebase_service_1.FirebaseStorageService.subirArchivo(files[campo][0].path, carpeta);
                return resultado.url;
            }
            return null;
        };
        const urlFotoPerfil = (await subirSiExiste('foto', 'observadores/fotos')) || '';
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
        const cpEncontrado = encontrarValor([
            'datos_personales.lugar_residencia.cp',
            'datos_personales.lugar_residencia.codigo_postal',
            'lugar_residencia.cp', 'cp',
        ]);
        req.body = {
            tipo: 'observador',
            clave_organizacion: idOrganizador,
            datos_personales: {
                nombre: encontrarValor(['datos_personales.nombre', 'nombre']),
                apellido_p: encontrarValor(['datos_personales.apellido_p', 'apellido_paterno', 'apellido_p']),
                apellido_m: encontrarValor(['datos_personales.apellido_m', 'apellido_materno', 'apellido_m']),
                fecha_nacimiento: encontrarValor(['datos_personales.fecha_nacimiento', 'fecha_nacimiento']),
                curp: encontrarValor(['datos_personales.curp', 'curp']),
                correo: encontrarValor(['datos_personales.correo', 'correo']),
                telefono: encontrarValor(['datos_personales.telefono', 'telefono']),
                sexo: encontrarValor(['datos_personales.sexo', 'sexo']),
                foto: urlFotoPerfil || encontrarValor(['datos_personales.foto', 'foto']) || '',
                contraseña: encontrarValor(['datos_personales.contraseña', 'contraseña', 'password']),
                lugar_residencia: {
                    cp: cpEncontrado,
                    codigo_postal: cpEncontrado,
                    calle: encontrarValor(['datos_personales.lugar_residencia.calle', 'lugar_residencia.calle', 'calle']),
                    colonia: encontrarValor(['datos_personales.lugar_residencia.colonia', 'lugar_residencia.colonia', 'colonia']),
                    municipio: encontrarValor(['datos_personales.lugar_residencia.municipio', 'lugar_residencia.municipio', 'municipio']),
                    estado: encontrarValor(['datos_personales.lugar_residencia.estado', 'lugar_residencia.estado', 'estado']),
                    pais: encontrarValor(['datos_personales.lugar_residencia.pais', 'lugar_residencia.pais', 'pais']) || 'México',
                },
            },
            configuracion: { notificaciones_email: true, tema_oscuro: false, idioma: 'es' },
        };
        req.params.tipo = 'observador';
        await (0, exports.registrarUsuario)(req, res);
    }
    catch (error) {
        handleError(res, error);
    }
};
exports.registrarObservador = registrarObservador;
// ─────────────────────────────────────────────────────────────
// PARTICIPANTE
// ─────────────────────────────────────────────────────────────
const registrarParticipante = async (req, res) => {
    try {
        let body = { ...req.body };
        if (body.datos && typeof body.datos === 'string') {
            try {
                body = { ...body, ...JSON.parse(body.datos) };
            }
            catch {
                res.status(400).json({ success: false, message: 'El campo "datos" contiene un JSON inválido.' });
                return;
            }
        }
        const files = (req.files || {});
        const urlsDocumentos = {};
        const subirSiExiste = async (campo, carpeta) => {
            if (files[campo]?.[0]) {
                const resultado = await firebase_service_1.FirebaseStorageService.subirArchivo(files[campo][0].path, carpeta);
                return resultado.url;
            }
            return null;
        };
        const urlFotoPerfil = (await subirSiExiste('foto', 'participantes/fotos')) || '';
        urlsDocumentos.permiso_tutor = await subirSiExiste('permiso_tutor', 'participantes/documentos');
        urlsDocumentos.ine_tutor = await subirSiExiste('ine_tutor', 'participantes/documentos');
        urlsDocumentos.acta_nacimiento = await subirSiExiste('acta_nacimiento', 'participantes/documentos');
        urlsDocumentos.boleta_calificacion = await subirSiExiste('boleta_calificacion', 'participantes/documentos');
        urlsDocumentos.RUA = await subirSiExiste('RUA', 'participantes/documentos');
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
        const getUrlDoc = (campo) => {
            if (urlsDocumentos[campo])
                return urlsDocumentos[campo];
            return encontrarValor([`datos_especificos.documentos.${campo}`, `documentos.${campo}`, campo]);
        };
        // Normalizar sexo: el frontend envía 'H', 'M', 'O' directamente
        const sexoRaw = encontrarValor(['datos_personales.sexo', 'sexo']);
        const idCategoria = encontrarValor(['datos_especificos.categoria.id_categoria', 'categoria.id_categoria', 'id_categoria']);
        const nombreCategoria = encontrarValor(['datos_especificos.categoria.nombre_categoria', 'categoria.nombre_categoria', 'nombre_categoria']);
        const parentesco = encontrarValor(['datos_especificos.datos_tutor.parentesco', 'datos_tutor.parentesco', 'datos_tutor_parentesco']);
        req.body = {
            tipo: 'participante',
            clave_organizacion: encontrarValor(['clave_organizacion']) || '',
            datos_personales: {
                nombre: encontrarValor(['datos_personales.nombre', 'nombre']),
                apellido_p: encontrarValor(['datos_personales.apellido_p', 'apellido_paterno', 'apellido_p']),
                apellido_m: encontrarValor(['datos_personales.apellido_m', 'apellido_materno', 'apellido_m']),
                fecha_nacimiento: encontrarValor(['datos_personales.fecha_nacimiento', 'fecha_nacimiento']),
                curp: encontrarValor(['datos_personales.curp', 'curp']),
                correo: encontrarValor(['datos_personales.correo', 'correo']),
                telefono: encontrarValor(['datos_personales.telefono', 'telefono']),
                sexo: sexoRaw,
                lugar_nacimiento: encontrarValor(['datos_personales.lugar_nacimiento', 'lugar_nacimiento', 'municipio']),
                foto: urlFotoPerfil || encontrarValor(['datos_personales.foto', 'foto']) || 'base64_placeholder',
                lugar_residencia: {
                    cp: encontrarValor(['datos_personales.lugar_residencia.codigo_postal', 'lugar_residencia.cp', 'cp']),
                    calle: encontrarValor(['datos_personales.lugar_residencia.calle', 'lugar_residencia.calle', 'calle']),
                    colonia: encontrarValor(['datos_personales.lugar_residencia.colonia', 'lugar_residencia.colonia', 'colonia']),
                    municipio: encontrarValor(['datos_personales.lugar_residencia.municipio', 'lugar_residencia.municipio', 'municipio']),
                    estado: encontrarValor(['datos_personales.lugar_residencia.estado', 'lugar_residencia.estado', 'estado']),
                    pais: encontrarValor(['datos_personales.lugar_residencia.pais', 'lugar_residencia.pais', 'pais']) || 'México',
                },
            },
            configuracion: { notificaciones_email: true, tema_oscuro: false, idioma: 'es' },
            documentos: {
                permiso_tutor: getUrlDoc('permiso_tutor'),
                ine_tutor: getUrlDoc('ine_tutor'),
                acta_nacimiento: getUrlDoc('acta_nacimiento'),
                boleta_calificacion: getUrlDoc('boleta_calificacion'),
                RUA: getUrlDoc('RUA'),
            },
            datos_tutor: {
                nombre_completo: encontrarValor(['datos_especificos.datos_tutor.nombre_completo', 'datos_tutor.nombre_completo', 'datos_tutor_nombre_completo']),
                telefono: encontrarValor(['datos_especificos.datos_tutor.telefono', 'datos_tutor.telefono', 'datos_tutor_telefono']),
                correo: encontrarValor(['datos_especificos.datos_tutor.correo', 'datos_tutor.correo', 'datos_tutor_correo']),
                parentesco: parentesco ? parentesco.toLowerCase() : '',
            },
            categoria: idCategoria ? { id_categoria: idCategoria, nombre_categoria: nombreCategoria || '' } : null,
            configuracion_seguridad: { debe_cambiar_contraseña: true },
        };
        req.params.tipo = 'participante';
        await (0, exports.registrarUsuario)(req, res);
    }
    catch (error) {
        handleError(res, error);
    }
};
exports.registrarParticipante = registrarParticipante;
// ─────────────────────────────────────────────────────────────
// ENTRENADOR
// ─────────────────────────────────────────────────────────────
const registrarEntrenador = async (req, res) => {
    try {
        let body = JSON.parse(JSON.stringify(req.body));
        if (body.datos && typeof body.datos === 'string') {
            try {
                body = { ...body, ...JSON.parse(body.datos) };
            }
            catch {
                res.status(400).json({ success: false, message: 'El campo "datos" contiene un JSON inválido.' });
                return;
            }
        }
        const files = (req.files || {});
        const subirSiExiste = async (campo, carpeta) => {
            if (files[campo]?.[0]) {
                const resultado = await firebase_service_1.FirebaseStorageService.subirArchivo(files[campo][0].path, carpeta);
                return resultado.url;
            }
            return null;
        };
        const urlFotoPerfil = (await subirSiExiste('foto', 'entrenadores/fotos')) || '';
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
        const cpEncontrado = encontrarValor([
            'datos_personales.lugar_residencia.cp',
            'datos_personales.lugar_residencia.codigo_postal',
            'lugar_residencia.cp', 'cp',
        ]);
        req.body = {
            tipo: 'entrenador',
            clave_organizacion: encontrarValor(['clave_organizacion']),
            datos_personales: {
                nombre: encontrarValor(['datos_personales.nombre', 'nombre']),
                apellido_p: encontrarValor(['datos_personales.apellido_p', 'apellido_paterno', 'apellido_p']),
                apellido_m: encontrarValor(['datos_personales.apellido_m', 'apellido_materno', 'apellido_m']),
                fecha_nacimiento: encontrarValor(['datos_personales.fecha_nacimiento', 'fecha_nacimiento']),
                curp: encontrarValor(['datos_personales.curp', 'curp']),
                correo: encontrarValor(['datos_personales.correo', 'correo']),
                telefono: encontrarValor(['datos_personales.telefono', 'telefono']),
                sexo: encontrarValor(['datos_personales.sexo', 'sexo']),
                foto: urlFotoPerfil || encontrarValor(['datos_personales.foto', 'foto']) || '',
                contraseña: encontrarValor(['datos_personales.contraseña', 'contraseña', 'password']),
                lugar_residencia: {
                    cp: cpEncontrado,
                    codigo_postal: cpEncontrado,
                    calle: encontrarValor(['datos_personales.lugar_residencia.calle', 'lugar_residencia.calle', 'calle']),
                    colonia: encontrarValor(['datos_personales.lugar_residencia.colonia', 'lugar_residencia.colonia', 'colonia']),
                    municipio: encontrarValor(['datos_personales.lugar_residencia.municipio', 'lugar_residencia.municipio', 'municipio']),
                    estado: encontrarValor(['datos_personales.lugar_residencia.estado', 'lugar_residencia.estado', 'estado']),
                    pais: encontrarValor(['datos_personales.lugar_residencia.pais', 'lugar_residencia.pais', 'pais']) || 'México',
                },
            },
            certificaciones: {
                numero_licencia: encontrarValor(['datos_personales.certificaciones.numero_licencia', 'certificaciones.numero_licencia', 'numero_licencia']),
                documento_certificacion: encontrarValor(['datos_personales.certificaciones.documento_certificacion', 'certificaciones.documento_certificacion', 'documento_certificacion']),
                nivel: encontrarValor(['datos_personales.certificaciones.nivel', 'certificaciones.nivel', 'nivel']),
                especialidad: encontrarValor(['datos_personales.certificaciones.especialidad', 'certificaciones.especialidad', 'especialidad']),
            },
            equipos_asignados: [],
            configuracion: { notificaciones_email: true, tema_oscuro: false, idioma: 'es' },
        };
        req.params.tipo = 'entrenador';
        await (0, exports.registrarUsuario)(req, res);
    }
    catch (error) {
        handleError(res, error);
    }
};
exports.registrarEntrenador = registrarEntrenador;
// ─────────────────────────────────────────────────────────────
// ÁRBITRO
// ─────────────────────────────────────────────────────────────
const registrarArbitro = async (req, res) => {
    try {
        const organizadorLogueado = req.usuario || req.user;
        if (!organizadorLogueado?.clave_organizacion) {
            res.status(401).json({ success: false, message: 'No se pudo identificar la organización del usuario logueado.' });
            return;
        }
        const idOrganizador = organizadorLogueado.clave_organizacion;
        let body = JSON.parse(JSON.stringify(req.body));
        if (body.datos && typeof body.datos === 'string') {
            try {
                body = { ...body, ...JSON.parse(body.datos) };
            }
            catch {
                res.status(400).json({ success: false, message: 'El campo "datos" contiene un JSON inválido.' });
                return;
            }
        }
        const files = (req.files || {});
        const subirSiExiste = async (campo, carpeta) => {
            if (files[campo]?.[0]) {
                const resultado = await firebase_service_1.FirebaseStorageService.subirArchivo(files[campo][0].path, carpeta);
                return resultado.url;
            }
            return null;
        };
        const urlFotoArbitro = (await subirSiExiste('foto', 'arbitros/fotos')) || '';
        const urlDocumentoArbitro = (await subirSiExiste('documento_arbitro', 'arbitros/documentos')) || '';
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
        const cpEncontrado = encontrarValor([
            'datos_personales.lugar_residencia.cp',
            'datos_personales.lugar_residencia.codigo_postal',
            'lugar_residencia.cp', 'cp',
        ]);
        const estadisticas = {
            partidos_arbitrados: parseInt(encontrarValor(['estadisticas.partidos_arbitrados', 'partidos_arbitrados'])) || 0,
            valoracion_promedio: parseFloat(encontrarValor(['estadisticas.valoracion_promedio', 'valoracion_promedio'])) || 0,
            años_experiencia: parseInt(encontrarValor(['estadisticas.años_experiencia', 'estadisticas.anos_experiencia', 'años_experiencia', 'anos_experiencia'])) || 0,
        };
        req.body = {
            tipo: 'arbitro',
            clave_organizacion: idOrganizador,
            datos_personales: {
                nombre: encontrarValor(['datos_personales.nombre', 'nombre']),
                apellido_p: encontrarValor(['datos_personales.apellido_p', 'apellido_paterno', 'apellido_p']),
                apellido_m: encontrarValor(['datos_personales.apellido_m', 'apellido_materno', 'apellido_m']),
                fecha_nacimiento: encontrarValor(['datos_personales.fecha_nacimiento', 'fecha_nacimiento']),
                curp: encontrarValor(['datos_personales.curp', 'curp']),
                correo: encontrarValor(['datos_personales.correo', 'correo']),
                telefono: encontrarValor(['datos_personales.telefono', 'telefono']),
                sexo: encontrarValor(['datos_personales.sexo', 'sexo']),
                foto: urlFotoArbitro || encontrarValor(['datos_personales.foto', 'foto']) || '',
                contraseña: encontrarValor(['datos_personales.contraseña', 'contraseña', 'password']),
                lugar_residencia: {
                    cp: cpEncontrado,
                    codigo_postal: cpEncontrado,
                    calle: encontrarValor(['datos_personales.lugar_residencia.calle', 'lugar_residencia.calle', 'calle']),
                    colonia: encontrarValor(['datos_personales.lugar_residencia.colonia', 'lugar_residencia.colonia', 'colonia']),
                    municipio: encontrarValor(['datos_personales.lugar_residencia.municipio', 'lugar_residencia.municipio', 'municipio']),
                    estado: encontrarValor(['datos_personales.lugar_residencia.estado', 'lugar_residencia.estado', 'estado']),
                    pais: encontrarValor(['datos_personales.lugar_residencia.pais', 'lugar_residencia.pais', 'pais']) || 'México',
                },
            },
            datos_especificos: {
                numero_licencia: encontrarValor(['numero_licencia', 'licencia', 'datos_especificos.numero_licencia']),
                documento_arbitro: urlDocumentoArbitro || encontrarValor(['documento_arbitro', 'datos_especificos.documento_arbitro', 'datos_personales.documento_arbitro']) || '',
                estadisticas,
                disponible: encontrarValor(['disponible', 'datos_especificos.disponible']) !== '' ? encontrarValor(['disponible', 'datos_especificos.disponible']) : true,
            },
            configuracion: { notificaciones_email: true, tema_oscuro: false, idioma: 'es' },
        };
        req.params.tipo = 'arbitro';
        await (0, exports.registrarUsuario)(req, res);
    }
    catch (error) {
        handleError(res, error);
    }
};
exports.registrarArbitro = registrarArbitro;
