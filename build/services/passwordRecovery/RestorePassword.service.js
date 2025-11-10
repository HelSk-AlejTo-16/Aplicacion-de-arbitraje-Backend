"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RestorePasswordService = void 0;
// services/RestorePasswordService.ts
const bcrypt_1 = __importDefault(require("bcrypt"));
const Usuario_model_1 = __importDefault(require("../../models/BD/Usuario.model"));
const PasswordResetToken_1 = __importDefault(require("../../models/BD/PasswordResetToken"));
const Email_service_1 = require("./Email.service");
const PasswordRecovery_service_1 = require("./PasswordRecovery.service");
class RestorePasswordService {
    constructor() {
        this.emailService = new Email_service_1.EmailService();
        this.passwordRecoveryService = new PasswordRecovery_service_1.PasswordRecoveryService();
    }
    /**
     * Restablecer contraseña con token válido
     */
    async restablecerContraseña(token, nuevaContraseña) {
        try {
            console.log('Restableciendo contraseña para token:', token);
            // Validar token
            const tokenValidation = await this.passwordRecoveryService.validarToken(token);
            if (!tokenValidation.valid || !tokenValidation.usuario_tipo || !tokenValidation.usuario_id) {
                return {
                    success: false,
                    message: tokenValidation.message
                };
            }
            // VERIFICACION: Asegurar que no sea participante
            if (tokenValidation.usuario_tipo === 'participante') {
                console.log('Intento de restablecer contraseña de participante bloqueado');
                return {
                    success: false,
                    message: 'Operacion no permitida.'
                };
            }
            // Hashear nueva contraseña
            const saltRounds = 12;
            const hashedPassword = await bcrypt_1.default.hash(nuevaContraseña, saltRounds);
            // Actualizar contraseña en el sistema unificado
            const usuarioActualizado = await Usuario_model_1.default.findByIdAndUpdate(tokenValidation.usuario_id, {
                'datos_personales.contraseña': hashedPassword,
                fecha_actualizacion: new Date()
            }, { new: true });
            if (!usuarioActualizado) {
                return {
                    success: false,
                    message: 'Error al actualizar la contraseña'
                };
            }
            // Marcar token como utilizado
            await PasswordResetToken_1.default.findOneAndUpdate({ token }, { used: true });
            // Enviar correo de confirmación
            if (tokenValidation.email) {
                await this.emailService.enviarCorreoConfirmacionCambio(tokenValidation.email);
            }
            console.log('Contraseña restablecida exitosamente para:', tokenValidation.email);
            return {
                success: true,
                message: 'Contraseña restablecida exitosamente'
            };
        }
        catch (error) {
            console.error('Error en restablecerContraseña:', error);
            throw new Error('Error al restablecer la contraseña');
        }
    }
    /**
     * Cambiar contraseña (cuando el usuario está loggeado)
     */
    async cambiarContraseña(usuarioId, contraseñaActual, nuevaContraseña) {
        try {
            console.log('Cambiando contraseña para usuario:', usuarioId);
            // Buscar usuario en el sistema unificado
            const usuario = await Usuario_model_1.default.findById(usuarioId);
            if (!usuario) {
                return {
                    success: false,
                    message: 'Usuario no encontrado'
                };
            }
            // VERIFICACION: No permitir a participantes
            if (usuario.tipo === 'participante') {
                return {
                    success: false,
                    message: 'Operacion no permitida para este tipo de usuario'
                };
            }
            // Verificar que el usuario tenga contraseña configurada
            if (!usuario.datos_personales.contraseña) {
                return {
                    success: false,
                    message: 'El usuario no tiene contraseña configurada'
                };
            }
            // Verificar contraseña actual
            const isCurrentPasswordValid = await bcrypt_1.default.compare(contraseñaActual, usuario.datos_personales.contraseña);
            if (!isCurrentPasswordValid) {
                return {
                    success: false,
                    message: 'La contraseña actual es incorrecta'
                };
            }
            // Hashear nueva contraseña
            const saltRounds = 12;
            const hashedPassword = await bcrypt_1.default.hash(nuevaContraseña, saltRounds);
            // Actualizar contraseña en el sistema unificado
            await Usuario_model_1.default.findByIdAndUpdate(usuarioId, {
                'datos_personales.contraseña': hashedPassword,
                fecha_actualizacion: new Date()
            });
            console.log('Contraseña cambiada exitosamente para usuario:', usuarioId);
            return {
                success: true,
                message: 'Contraseña actualizada exitosamente'
            };
        }
        catch (error) {
            console.error('Error en cambiarContraseña:', error);
            throw new Error('Error al cambiar la contraseña');
        }
    }
}
exports.RestorePasswordService = RestorePasswordService;
exports.default = new RestorePasswordService();
