"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const Usuario_model_1 = __importDefault(require("../../models/BD/Usuario.model"));
const UsuarioFactory_factory_1 = require("../../factories/user_factory/UsuarioFactory.factory");
class LoginService {
    constructor() {
        this.ACCESS_TOKEN_EXPIRES = '15m'; // 15 minutos
        this.REFRESH_TOKEN_EXPIRES = '7d'; // 7 días
        this.refreshTokens = new Map(); // Almacena refresh tokens (en producción usa Redis)
    }
    /**
     * Realiza el login para cualquier tipo de usuario
     */
    async loginUsuario(datos) {
        const { correo, contraseña } = datos;
        try {
            console.log('🔐 Intentando login para:', correo);
            // 1. Validar que vengan los datos
            if (!correo || !contraseña) {
                throw new Error('Correo y contraseña son requeridos');
            }
            // 2. Buscar usuario por correo
            const usuario = await Usuario_model_1.default.findOne({
                'datos_personales.correo': correo.toLowerCase().trim()
            });
            if (!usuario) {
                console.log('Usuario no encontrado para correo:', correo);
                throw new Error('Credenciales inválidas');
            }
            // 3. Verificar que el usuario esté activo
            if (usuario.estado !== 'activo') {
                throw new Error(`La cuenta está ${usuario.estado}. Contacta al administrador`);
            }
            // 4. Verificar contraseña
            if (!usuario.datos_personales.contraseña) {
                console.log('❌ Usuario no tiene contraseña configurada');
                throw new Error('Credenciales inválidas');
            }
            const contraseñaValida = await bcrypt_1.default.compare(contraseña, usuario.datos_personales.contraseña);
            if (!contraseñaValida) {
                console.log('❌ Contraseña incorrecta');
                throw new Error('Credenciales inválidas');
            }
            // 5. Generar tokens
            const tokens = this.generarTokens(usuario);
            // 6. Almacenar refresh token
            this.almacenarRefreshToken(usuario.id.toString(), tokens.refresh_token);
            // 7. Crear usuario con la clase correspondiente
            const usuarioInstancia = UsuarioFactory_factory_1.UsuarioFactory.crearUsuario(usuario.tipo, usuario);
            console.log('✅ Login exitoso para:', usuario.tipo);
            return {
                message: 'Login exitoso',
                success: true,
                usuario: usuarioInstancia,
                access_token: tokens.access_token,
                refresh_token: tokens.refresh_token
            };
        }
        catch (error) {
            console.error('💥 Error en loginService:', error);
            throw error;
        }
    }
    /**
     * Genera access y refresh tokens
     */
    generarTokens(usuario) {
        const usuarioId = this.obtenerIdComoString(usuario._id);
        // Access Token
        const accessPayload = {
            usuarioId,
            tipo: usuario.tipo,
            correo: usuario.datos_personales.correo,
            clave_organizacion: usuario.clave_organizacion,
            tokenType: 'access'
        };
        // Refresh Token
        const refreshPayload = {
            usuarioId,
            tipo: usuario.tipo,
            clave_organizacion: usuario.clave_organizacion,
            tokenType: 'refresh'
        };
        const secret = this.getJWTSecret();
        const access_token = jsonwebtoken_1.default.sign(accessPayload, secret, {
            expiresIn: this.ACCESS_TOKEN_EXPIRES
        });
        const refresh_token = jsonwebtoken_1.default.sign(refreshPayload, secret, {
            expiresIn: this.REFRESH_TOKEN_EXPIRES
        });
        return { access_token, refresh_token };
    }
    /**
     * Refresca un access token usando un refresh token válido
     */
    async refreshAccessToken(refreshToken) {
        try {
            // 1. Verificar que el refresh token sea válido
            const payload = this.verificarToken(refreshToken, 'refresh');
            // 2. Verificar que el token sea del tipo correcto
            if (payload.tokenType !== 'refresh') {
                throw new Error('Tipo de token inválido');
            }
            // 3. Verificar que el refresh token esté almacenado
            const storedToken = this.refreshTokens.get(payload.usuarioId);
            if (!storedToken || storedToken !== refreshToken) {
                throw new Error('Refresh token inválido o expirado');
            }
            // 4. Obtener usuario para verificar que sigue activo
            const usuario = await this.obtenerUsuarioPorId(payload.usuarioId);
            if (!usuario || usuario.estado !== 'activo') {
                this.refreshTokens.delete(payload.usuarioId); // Limpiar token inválido
                throw new Error('Usuario no encontrado o inactivo');
            }
            // 5. Generar nuevos tokens
            const newTokens = this.generarTokens(usuario);
            // 6. Reemplazar el refresh token antiguo con el nuevo
            this.refreshTokens.set(payload.usuarioId, newTokens.refresh_token);
            return newTokens;
        }
        catch (error) {
            console.error('💥 Error refrescando token:', error);
            throw error;
        }
    }
    /**
     * Almacena un refresh token (en producción usar Redis)
     */
    almacenarRefreshToken(usuarioId, refreshToken) {
        this.refreshTokens.set(usuarioId, refreshToken);
    }
    /**
     * Revoca un refresh token (logout)
     */
    revocarRefreshToken(usuarioId) {
        return this.refreshTokens.delete(usuarioId);
    }
    /**
     * Verifica un token con validación de tipo
     */
    verificarToken(token, expectedType) {
        const secret = this.getJWTSecret();
        try {
            const payload = jsonwebtoken_1.default.verify(token, secret);
            // Si se especifica un tipo esperado, validarlo
            if (expectedType && payload.tokenType !== expectedType) {
                throw new Error(`Token tipo '${payload.tokenType}' no es válido para esta operación`);
            }
            return payload;
        }
        catch (error) {
            if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
                throw new Error('Token expirado');
            }
            else if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
                throw new Error('Token inválido');
            }
            throw new Error('Error verificando token');
        }
    }
    /**
     * Verifica específicamente un access token
     */
    verificarAccessToken(token) {
        return this.verificarToken(token, 'access');
    }
    /**
     * Método seguro para obtener el ID como string
     */
    obtenerIdComoString(id) {
        if (typeof id === 'string') {
            return id;
        }
        else if (id && typeof id.toString === 'function') {
            return id.toString();
        }
        else {
            console.error('❌ ID inválido:', id);
            throw new Error('ID de usuario inválido');
        }
    }
    /**
     * Obtiene el secreto JWT
     */
    getJWTSecret() {
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            throw new Error('JWT_SECRET no está configurado en las variables de entorno');
        }
        return secret;
    }
    /**
     * Obtiene un usuario por su ID sin la contraseña
     */
    async obtenerUsuarioPorId(id) {
        const usuario = await Usuario_model_1.default.findById(id).select('-datos_personales.contraseña');
        return usuario;
    }
    /**
     * Verifica si un usuario existe y está activo
     */
    async verificarUsuarioActivo(correo) {
        const usuario = await Usuario_model_1.default.findOne({
            'datos_personales.correo': correo.toLowerCase().trim(),
            estado: 'activo'
        });
        return !!usuario;
    }
    /**
     * Obtiene usuario por correo
     */
    async obtenerUsuarioPorCorreo(correo) {
        return await Usuario_model_1.default.findOne({
            'datos_personales.correo': correo.toLowerCase().trim()
        });
    }
}
exports.default = new LoginService();
