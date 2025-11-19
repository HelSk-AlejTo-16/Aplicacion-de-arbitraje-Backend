"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// services/loginService/login.service.ts
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const Usuario_model_1 = __importDefault(require("../../models/BD/Usuario.model"));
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
            console.log('👤 Usuario encontrado:', usuario ? 'Sí' : 'No');
            if (!usuario) {
                console.log('❌ Usuario no encontrado para correo:', correo);
                throw new Error('Credenciales inválidas');
            }
            console.log('📋 Datos del usuario:', {
                id: usuario._id,
                tipo: usuario.tipo,
                clave_organizacion: usuario.clave_organizacion,
                tieneContraseña: !!usuario.datos_personales.contraseña
            });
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
            console.log('✅ Login exitoso para:', usuario.datos_personales.correo);
            // 6. Preparar respuesta - CORRECCIÓN DEL ERROR TYPESCRIPT
            return {
                message: 'Login exitoso',
                success: true,
                usuario: {
                    id: usuario.id_usuario, // ✅ Método seguro
                    tipo: usuario.tipo,
                    correo: usuario.datos_personales.correo,
                    nombre: usuario.datos_personales.nombre,
                    apellido_p: usuario.datos_personales.apellido_p,
                    apellido_m: usuario.datos_personales.apellido_m,
                    estado: usuario.estado,
                    jwt_token: token,
                    jwt_refresh_token: token,
                    user_rol: usuario.tipo,
                    avatar_url: usuario.datos_personales.foto,
                    datos_especificos: this.filtrarDatosEspecificos(usuario),
                    clave_organizacion: usuario.clave_organizacion,
                    debe_cambiar_contraseña: usuario.configuracion_seguridad?.debe_cambiar_contraseña || false,
                }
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
     * Filtra y adapta los datos específicos según el tipo de usuario
     */
    filtrarDatosEspecificos(usuario) {
        switch (usuario.tipo) {
            case 'organizador':
                return {
                    clave_organizacion: usuario.datos_especificos.clave_organizacion,
                    nombre_organizacion: usuario.datos_especificos.datos_organizacion?.nombre_organizacion,
                    configuracion: usuario.datos_especificos.configuracion
                };
            case 'participante':
                return {
                    categoria: usuario.datos_especificos.categoria,
                    datos_tutor: {
                        nombre_completo: usuario.datos_especificos.datos_tutor?.nombre_completo,
                        telefono: usuario.datos_especificos.datos_tutor?.telefono,
                        parentesco: usuario.datos_especificos.datos_tutor?.parentesco
                    },
                    equipos_activos: usuario.datos_especificos.equipos?.filter((equipo) => equipo.estado === 'activo').length
                };
            case 'entrenador':
                return {
                    numero_licencia: usuario.datos_especificos.certificaciones?.numero_licencia,
                    nivel: usuario.datos_especificos.certificaciones?.nivel,
                    equipos_asignados: usuario.datos_especificos.equipos_asignados?.length || 0
                };
            case 'arbitro':
                return {
                    numero_licencia: usuario.datos_especificos.numero_licencia,
                    partidos_arbitrados: usuario.datos_especificos.estadisticas?.partidos_arbitrados || 0,
                    disponible: usuario.datos_especificos.disponible
                };
            default:
                return {};
        }
    }
    /**
     * Genera el token JWT
     */
    generarToken(usuario) {
        // CORRECCIÓN: Obtener clave_organizacion correctamente
        let claveOrganizacion;
        if (usuario.tipo === 'organizador') {
            // Para organizador, está en datos_especificos
            claveOrganizacion = usuario.datos_especificos?.clave_organizacion || 'ORG001';
        }
        else {
            // Para otros tipos, está en el nivel raíz
            claveOrganizacion = usuario.clave_organizacion || 'ORG001';
        }
        console.log('🔑 Generando token con:', {
            usuarioId: this.obtenerIdComoString(usuario._id),
            tipo: usuario.tipo,
            correo: usuario.datos_personales.correo,
            clave_organizacion: claveOrganizacion
        });
        const payload = {
            usuarioId: this.obtenerIdComoString(usuario._id), // ✅ Usar método seguro
            tipo: usuario.tipo,
            correo: usuario.datos_personales.correo,
            clave_organizacion: claveOrganizacion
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
