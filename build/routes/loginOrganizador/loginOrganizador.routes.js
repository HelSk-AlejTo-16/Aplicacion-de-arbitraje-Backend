"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// routes/auth.routes.ts
const express_1 = require("express");
const login_user_controller_1 = require("../../controllers/loginController/login_user.controller");
const auth_middleware_1 = require("../../middleware/auth/auth.middleware");
const login_user_service_1 = __importDefault(require("../../services/loginService/login_user.service"));
const mongoose_1 = require("mongoose");
class AuthRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // Login para cualquier tipo de usuario
        this.router.post('/login', login_user_controller_1.loginController);
        // Perfil del usuario autenticado (cualquier tipo)
        this.router.get('/perfil', auth_middleware_1.verificarTokenMiddleware, async (req, res) => {
            try {
                // Logs de debug
                console.log('=== DEBUG PERFIL USUARIO ===');
                console.log('Headers:', req.headers.authorization);
                console.log('req.usuario completo:', req.usuario);
                console.log('Tipo de req.usuario:', typeof req.usuario);
                console.log('Keys de req.usuario:', req.usuario ? Object.keys(req.usuario) : 'undefined');
                console.log('============================');
                // Extraer el ID del usuario
                const usuarioId = req.usuario?.usuarioId;
                console.log('✅ usuarioId extraído:', usuarioId);
                console.log('✅ Tipo de usuario:', req.usuario?.tipo);
                if (!usuarioId) {
                    console.log('❌ No hay usuarioId');
                    return res.status(401).json({
                        success: false,
                        message: 'No se proporcionó el ID del usuario',
                        debug: req.usuario
                    });
                }
                if (!(0, mongoose_1.isValidObjectId)(usuarioId)) {
                    console.log('❌ usuarioId no es válido como ObjectId');
                    return res.status(400).json({
                        success: false,
                        message: 'ID inválido - Formato incorrecto',
                        debug: { usuarioId, tipo: typeof usuarioId }
                    });
                }
                console.log('🔍 Buscando usuario en DB...');
                const usuario = await login_user_service_1.default.obtenerUsuarioPorId(usuarioId);
                if (!usuario) {
                    console.log('❌ Usuario no encontrado en DB');
                    return res.status(404).json({
                        success: false,
                        message: 'Usuario no encontrado'
                    });
                }
                console.log('✅ Usuario encontrado, enviando respuesta');
                // Preparar respuesta según el tipo de usuario
                const perfil = this.prepararPerfilUsuario(usuario);
                res.json({
                    success: true,
                    usuario: perfil
                });
            }
            catch (error) {
                console.error('💥 Error en perfil-usuario:', error);
                res.status(500).json({
                    success: false,
                    message: 'Error al obtener perfil',
                    error: error instanceof Error ? error.message : 'Error desconocido'
                });
            }
        });
        // Ruta específica para organizadores (backward compatibility)
        this.router.get('/perfil-organizador', auth_middleware_1.verificarTokenMiddleware, async (req, res) => {
            try {
                if (req.usuario?.tipo !== 'organizador') {
                    return res.status(403).json({
                        success: false,
                        message: 'Esta ruta es solo para organizadores'
                    });
                }
                const usuarioId = req.usuario.usuarioId;
                const usuario = await login_user_service_1.default.obtenerUsuarioPorId(usuarioId);
                if (!usuario) {
                    return res.status(404).json({
                        success: false,
                        message: 'Organizador no encontrado'
                    });
                }
                const perfilOrganizador = this.prepararPerfilOrganizador(usuario);
                res.json({
                    success: true,
                    organizador: perfilOrganizador
                });
            }
            catch (error) {
                console.error('Error en perfil-organizador:', error);
                res.status(500).json({
                    success: false,
                    message: 'Error al obtener perfil del organizador'
                });
            }
        });
        // Verificar token
        this.router.get('/verify-token', auth_middleware_1.verificarTokenMiddleware, (req, res) => {
            res.json({
                success: true,
                usuario: req.usuario,
                message: 'Token válido'
            });
        });
        // Health check
        this.router.get('/health', (req, res) => {
            res.json({
                success: true,
                message: 'Sistema de autenticación funcionando',
                timestamp: new Date().toISOString()
            });
        });
    }
    prepararPerfilUsuario(usuario) {
        const perfilBase = {
            id: usuario._id,
            tipo: usuario.tipo,
            datos_personales: {
                nombre: usuario.datos_personales.nombre,
                apellido_p: usuario.datos_personales.apellido_p,
                apellido_m: usuario.datos_personales.apellido_m,
                correo: usuario.datos_personales.correo,
                telefono: usuario.datos_personales.telefono,
                foto: usuario.datos_personales.foto,
                lugar_residencia: usuario.datos_personales.lugar_residencia
            },
            estado: usuario.estado,
            fecha_creacion: usuario.fecha_creacion
        };
        // Agregar datos específicos según el tipo
        switch (usuario.tipo) {
            case 'organizador':
                return {
                    ...perfilBase,
                    datos_especificos: {
                        clave_organizacion: usuario.datos_especificos.clave_organizacion,
                        datos_organizacion: usuario.datos_especificos.datos_organizacion,
                        contacto: usuario.datos_especificos.contacto,
                        configuracion: usuario.datos_especificos.configuracion
                    }
                };
            case 'participante':
                return {
                    ...perfilBase,
                    datos_especificos: {
                        documentos: usuario.datos_especificos.documentos,
                        datos_tutor: usuario.datos_especificos.datos_tutor,
                        categoria: usuario.datos_especificos.categoria,
                        equipos: usuario.datos_especificos.equipos,
                        estadisticas_generales: usuario.datos_especificos.estadisticas_generales
                    }
                };
            case 'entrenador':
                return {
                    ...perfilBase,
                    datos_especificos: {
                        certificaciones: usuario.datos_especificos.certificaciones,
                        equipos_asignados: usuario.datos_especificos.equipos_asignados
                    }
                };
            case 'arbitro':
                return {
                    ...perfilBase,
                    datos_especificos: {
                        numero_licencia: usuario.datos_especificos.numero_licencia,
                        contacto: usuario.datos_especificos.contacto,
                        estadisticas: usuario.datos_especificos.estadisticas,
                        disponible: usuario.datos_especificos.disponible
                    }
                };
            default:
                return perfilBase;
        }
    }
    prepararPerfilOrganizador(usuario) {
        return {
            id: usuario._id,
            clave_organizacion: usuario.datos_especificos.clave_organizacion,
            datos_personales: {
                nombre: usuario.datos_personales.nombre,
                apellido_p: usuario.datos_personales.apellido_p,
                apellido_m: usuario.datos_personales.apellido_m,
                correo: usuario.datos_personales.correo,
                telefono: usuario.datos_personales.telefono
            },
            datos_organizacion: usuario.datos_especificos.datos_organizacion,
            contacto: usuario.datos_especificos.contacto,
            configuracion: usuario.datos_especificos.configuracion,
            estado: usuario.estado
        };
    }
}
const authRoutes = new AuthRoutes();
exports.default = authRoutes.router;
