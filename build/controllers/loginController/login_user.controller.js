"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verificarTokenController = exports.loginController = void 0;
const login_user_service_1 = __importDefault(require("../../services/loginService/login_user.service"));
const loginController = async (req, res) => {
    try {
        const { correo, contraseña } = req.body;
        const resultado = await login_user_service_1.default.loginUsuario({
            correo,
            contraseña
        });
        console.log(`Login exitoso para: ${correo} (tipo: ${resultado.usuario.tipo})`);
        res.status(200).json(resultado);
    }
    catch (error) {
        if (error instanceof Error) {
            // Errores conocidos (credenciales inválidas, cuenta suspendida, etc.)
            console.error(`Error en login para ${req.body.correo}:`, error.message);
            res.status(401).json({
                success: false,
                error: error.message
            });
        }
        else {
            // Error desconocido
            console.error('Error interno en login:', error);
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor'
            });
        }
    }
};
exports.loginController = loginController;
/**
 * Controlador para verificar token
 */
const verificarTokenController = async (req, res) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');
        if (!token) {
            res.status(401).json({
                success: false,
                error: 'Token no proporcionado'
            });
            return;
        }
        const payload = login_user_service_1.default.verificarToken(token);
        // Obtener información actualizada del usuario
        const usuario = await login_user_service_1.default.obtenerUsuarioPorId(payload.usuarioId);
        if (!usuario) {
            res.status(404).json({
                success: false,
                error: 'Usuario no encontrado'
            });
            return;
        }
        res.status(200).json({
            success: true,
            usuario: {
                id: usuario._id,
                tipo: usuario.tipo,
                correo: usuario.datos_personales.correo,
                nombre: usuario.datos_personales.nombre,
                apellido_p: usuario.datos_personales.apellido_p,
                apellido_m: usuario.datos_personales.apellido_m,
                estado: usuario.estado
            },
            payload
        });
    }
    catch (error) {
        if (error instanceof Error) {
            res.status(401).json({
                success: false,
                error: error.message
            });
        }
        else {
            res.status(500).json({
                success: false,
                error: 'Error interno del servidor'
            });
        }
    }
};
exports.verificarTokenController = verificarTokenController;
