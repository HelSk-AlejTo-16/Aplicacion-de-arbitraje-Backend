"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// services/loginService/login.service.ts
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const Usuario_model_1 = __importDefault(require("../../models/BD/Usuario.model"));
const UsuarioFactory_factory_1 = require("../../factories/user_factory/UsuarioFactory.factory");
class LoginService {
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
            // 2. Buscar usuario por correo en datos_personales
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
            // 5. Generar JWT
            const token = this.generarToken(usuario);
            // 6. Crear usuario con la clase correspondiente
            const usuarioInstancia = UsuarioFactory_factory_1.UsuarioFactory.crearUsuario(usuario.tipo, usuario);
            console.log('✅ Login exitoso para:', usuario.datos_personales.correo);
            return {
                message: 'Login exitoso',
                success: true,
                usuario: usuarioInstancia,
                jwt_refresh_token: token,
                jwt_token: token
            };
        }
        catch (error) {
            console.error('💥 Error en loginService:', error);
            throw error;
        }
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
     * Genera el token JWT
     */
    generarToken(usuario) {
        console.log('🔑 Generando token con:', {
            usuarioId: this.obtenerIdComoString(usuario._id),
            tipo: usuario.tipo,
            correo: usuario.datos_personales.correo,
            clave_organizacion: usuario.clave_organizacion
        });
        const payload = {
            usuarioId: this.obtenerIdComoString(usuario._id),
            tipo: usuario.tipo,
            correo: usuario.datos_personales.correo,
            clave_organizacion: usuario.clave_organizacion
        };
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            throw new Error('JWT_SECRET no está configurado en las variables de entorno');
        }
        return jsonwebtoken_1.default.sign(payload, secret, {
            expiresIn: '24h'
        });
    }
    /**
     * Verifica y decodifica un token JWT
     */
    verificarToken(token) {
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            throw new Error('JWT_SECRET no está configurado');
        }
        try {
            return jsonwebtoken_1.default.verify(token, secret);
        }
        catch (error) {
            throw new Error('Token inválido o expirado');
        }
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
     * Obtiene usuario por correo (útil para verificación)
     */
    async obtenerUsuarioPorCorreo(correo) {
        return await Usuario_model_1.default.findOne({
            'datos_personales.correo': correo.toLowerCase().trim()
        });
    }
}
exports.default = new LoginService();
