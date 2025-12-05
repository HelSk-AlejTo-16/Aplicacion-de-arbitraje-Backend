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
        const datos = req.body.dat0os ? req.body.datos : req.body;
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
        console.error(`Error al registrar usuario:`, error);
        // Manejo de errores común
        if (error.name === 'ValidationError') {
            const errores = Object.values(error.errors).map((e) => e.message);
            res.status(401).json({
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
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.registrarUsuario = registrarUsuario;
// Controladores específicos para mejor semántica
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
const registrarParticipante = async (req, res) => {
    req.params.tipo = 'participante';
    await (0, exports.registrarUsuario)(req, res);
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
