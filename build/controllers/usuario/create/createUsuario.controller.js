"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registrarArbitro = exports.registrarEntrenador = exports.registrarParticipante = exports.registrarObservador = exports.registrarOrganizador = exports.registrarUsuario = void 0;
const createUsuario_service_1 = __importDefault(require("../../../services/usuario/create/createUsuario.service"));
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
        // 🆕 Manejo de errores de categoría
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
    req.params.tipo = 'organizador';
    await (0, exports.registrarUsuario)(req, res);
};
exports.registrarOrganizador = registrarOrganizador;
const registrarObservador = async (req, res) => {
    req.params.tipo = 'observador';
    await (0, exports.registrarUsuario)(req, res);
};
exports.registrarObservador = registrarObservador;
// 🆕 Modificado para manejar archivos
const registrarParticipante = async (req, res) => {
    try {
        console.log('🟢 PARTICIPANTE - Ejecutando código TypeScript actualizado');
        console.log('📥 Body ORIGINAL:', JSON.stringify(req.body, null, 2));
        req.params.tipo = 'participante';
        const files = req.files;
        console.log('📎 Files:', files);
        // 🆕 Si ya tiene la estructura correcta (JSON), NO reconstruir
        if (req.body.datos_personales && typeof req.body.datos_personales === 'object') {
            console.log('✅ Body ya viene estructurado (JSON), usando directamente');
            await (0, exports.registrarUsuario)(req, res);
            return;
        }
        // 🆕 Si viene plano (form-data), reconstruir
        console.log('🔄 Body plano (form-data), reconstruyendo...');
        req.body = {
            datos_personales: {
                nombre: req.body.nombre,
                apellido_p: req.body.apellido_paterno,
                apellido_m: req.body.apellido_materno,
                fecha_nacimiento: req.body.fecha_nacimiento,
                genero: req.body.genero,
                telefono: req.body.telefono,
                correo: req.body.correo,
                curp: req.body.curp,
                calle: req.body.calle,
                numero_exterior: req.body.numero_exterior,
                numero_interior: req.body.numero_interior,
                colonia: req.body.colonia,
                municipio: req.body.municipio,
                estado: req.body.estado,
                pais: req.body.pais || 'México',
                codigo_postal: req.body.codigo_postal
            },
            clave_organizacion: req.body.clave_organizacion,
            documentos: {
                permiso_tutor: files?.permiso_tutor?.[0]?.path || '',
                ine_tutor: files?.ine_tutor?.[0]?.path || '',
                acta_nacimiento: files?.acta_nacimiento?.[0]?.path || '',
                boleta_calificacion: files?.boleta_calificacion?.[0]?.path || '',
                RUA: files?.RUA?.[0]?.path || ''
            },
            datos_tutor: {
                nombre_completo: req.body.datos_tutor_nombre_completo,
                telefono: req.body.datos_tutor_telefono,
                correo: req.body.datos_tutor_correo,
                parentesco: req.body.datos_tutor_parentesco
            },
            categoria: {
                id_categoria: req.body.id_categoria
            }
        };
        console.log('📤 Body RECONSTRUIDO:', JSON.stringify(req.body, null, 2));
        await (0, exports.registrarUsuario)(req, res);
    }
    catch (error) {
        console.error('Error en registrarParticipante:', error);
        res.status(500).json({
            success: false,
            message: 'Error al procesar datos del participante',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.registrarParticipante = registrarParticipante;
const registrarEntrenador = async (req, res) => {
    req.params.tipo = 'entrenador';
    await (0, exports.registrarUsuario)(req, res);
};
exports.registrarEntrenador = registrarEntrenador;
const registrarArbitro = async (req, res) => {
    req.params.tipo = 'arbitro';
    await (0, exports.registrarUsuario)(req, res);
};
exports.registrarArbitro = registrarArbitro;
