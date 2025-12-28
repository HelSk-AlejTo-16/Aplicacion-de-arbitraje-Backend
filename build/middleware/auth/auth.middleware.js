"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireCualquieraDe = exports.requireArbitro = exports.requireEntrenador = exports.requireParticipante = exports.requireOrganizador = exports.requirePropiaCuentaOAdmin = exports.requireMismaOrganizacion = exports.requireTipoUsuario = exports.verificarTokenMiddleware = void 0;
const login_user_service_1 = __importDefault(require("../../services/loginService/login_user.service"));
const verificarTokenMiddleware = async (req, res, next) => {
    try {
        // 1. Obtener token del header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                success: false,
                error: 'Token de autenticación no proporcionado'
            });
            return;
        }
        const token = authHeader.split(' ')[1];
        // 2. Verificar y decodificar access token
        const decoded = login_user_service_1.default.verificarAccessToken(token);
        // 3. Verificar que el usuario siga activo y obtener datos actualizados
        const usuario = await login_user_service_1.default.obtenerUsuarioPorId(decoded.usuarioId);
        if (!usuario) {
            res.status(401).json({
                success: false,
                error: 'Usuario no encontrado'
            });
            return;
        }
        if (usuario.estado !== 'activo') {
            res.status(401).json({
                success: false,
                error: `La cuenta está ${usuario.estado}. Contacta al administrador`
            });
            return;
        }
        // 4. Agregar datos al request
        req.usuario = {
            usuarioId: decoded.usuarioId,
            tipo: decoded.tipo,
            correo: decoded.correo,
            clave_organizacion: decoded.clave_organizacion,
            datos_especificos: usuario.datos_especificos
        };
        next();
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message.includes('expirado')) {
                res.status(401).json({
                    success: false,
                    error: 'Token expirado. Usa el refresh token para obtener uno nuevo',
                    code: 'TOKEN_EXPIRED'
                });
            }
            else {
                res.status(401).json({
                    success: false,
                    error: error.message
                });
            }
        }
        else {
            res.status(401).json({
                success: false,
                error: 'Token inválido'
            });
        }
    }
};
exports.verificarTokenMiddleware = verificarTokenMiddleware;
/**
 * Middleware para verificar tipos específicos de usuario
 */
const requireTipoUsuario = (tiposPermitidos) => {
    return (req, res, next) => {
        if (!req.usuario) {
            res.status(401).json({
                success: false,
                error: 'Usuario no autenticado'
            });
            return;
        }
        if (!tiposPermitidos.includes(req.usuario.tipo)) {
            res.status(403).json({
                success: false,
                error: `Acceso denegado. Se requiere uno de los siguientes tipos: ${tiposPermitidos.join(', ')}`
            });
            return;
        }
        next();
    };
};
exports.requireTipoUsuario = requireTipoUsuario;
/**
 * Middleware para verificar si el usuario pertenece a una organización específica
 */
const requireMismaOrganizacion = (req, res, next) => {
    if (!req.usuario) {
        res.status(401).json({
            success: false,
            error: 'Usuario no autenticado'
        });
        return;
    }
    // Si la ruta tiene un parámetro de organizador, verificar que coincida
    const organizadorIdParam = req.params.organizadorId || req.params.clave_organizacion;
    if (organizadorIdParam && organizadorIdParam !== req.usuario.clave_organizacion) {
        res.status(403).json({
            success: false,
            error: 'Acceso denegado. No perteneces a esta organización'
        });
        return;
    }
    next();
};
exports.requireMismaOrganizacion = requireMismaOrganizacion;
/**
 * Middleware para verificar si el usuario es dueño de su cuenta o si es organizador
 */
const requirePropiaCuentaOAdmin = (req, res, next) => {
    // 1. Asegurarnos que ya pasó por verificarTokenMiddleware
    if (!req.usuario) {
        return res.status(401).json({ success: false, error: 'No autenticado' });
    }
    const idDelToken = req.usuario.usuarioId;
    const rolDelUsuario = req.usuario.tipo;
    const idAfectado = req.params.id; // El ID que viene en la URL (/desactivar/:id)
    // A) Si es Organizador (o Admin), puede borrar a quien sea.
    if (rolDelUsuario === 'organizador') {
        return next();
    }
    // B) Si no es jefe, verificamos si es SU propia cuenta.
    if (idDelToken === idAfectado) {
        return next();
    }
    // 3. Si no cumple ninguna, bloqueamos
    return res.status(403).json({
        success: false,
        error: 'No tienes permiso para modificar esta cuenta.'
    });
};
exports.requirePropiaCuentaOAdmin = requirePropiaCuentaOAdmin;
/**
 * Middleware para verificar permisos de administrador/organizador
 */
exports.requireOrganizador = [
    exports.verificarTokenMiddleware,
    (0, exports.requireTipoUsuario)(['organizador'])
];
/**
 * Middleware para verificar permisos de participantes
 */
exports.requireParticipante = [
    exports.verificarTokenMiddleware,
    (0, exports.requireTipoUsuario)(['participante'])
];
/**
 * Middleware para verificar permisos de entrenadores
 */
exports.requireEntrenador = [
    exports.verificarTokenMiddleware,
    (0, exports.requireTipoUsuario)(['entrenador'])
];
/**
 * Middleware para verificar permisos de árbitros
 */
exports.requireArbitro = [
    exports.verificarTokenMiddleware,
    (0, exports.requireTipoUsuario)(['arbitro'])
];
/**
 * Middleware para múltiples tipos de usuario
 */
const requireCualquieraDe = (tipos) => [
    exports.verificarTokenMiddleware,
    (0, exports.requireTipoUsuario)(tipos)
];
exports.requireCualquieraDe = requireCualquieraDe;
/**
 * Middleware para verificar permisos de organizador/entrenador (equipos)
 */ 
