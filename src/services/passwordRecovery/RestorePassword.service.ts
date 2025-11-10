// services/RestorePasswordService.ts
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import Usuario from '../../models/BD/Usuario.model';
import PasswordResetToken from '../../models/BD/PasswordResetToken';
import { EmailService } from './Email.service';
import { PasswordRecoveryService } from './PasswordRecovery.service';

export class RestorePasswordService {
    private emailService: EmailService;
    private passwordRecoveryService: PasswordRecoveryService;

    constructor() {
        this.emailService = new EmailService();
        this.passwordRecoveryService = new PasswordRecoveryService();
    }

    /**
     * Restablecer contraseña con token válido
     */
    async restablecerContraseña(
        token: string,
        nuevaContraseña: string
    ): Promise<{ success: boolean; message: string }> {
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
            const hashedPassword = await bcrypt.hash(nuevaContraseña, saltRounds);

            // Actualizar contraseña en el sistema unificado
            const usuarioActualizado = await Usuario.findByIdAndUpdate(
                tokenValidation.usuario_id,
                {
                    'datos_personales.contraseña': hashedPassword,
                    fecha_actualizacion: new Date()
                },
                { new: true }
            );

            if (!usuarioActualizado) {
                return {
                    success: false,
                    message: 'Error al actualizar la contraseña'
                };
            }

            // Marcar token como utilizado
            await PasswordResetToken.findOneAndUpdate(
                { token },
                { used: true }
            );

            // Enviar correo de confirmación
            if (tokenValidation.email) {
                await this.emailService.enviarCorreoConfirmacionCambio(
                    tokenValidation.email
                );
            }

            console.log('Contraseña restablecida exitosamente para:', tokenValidation.email);

            return {
                success: true,
                message: 'Contraseña restablecida exitosamente'
            };

        } catch (error) {
            console.error('Error en restablecerContraseña:', error);
            throw new Error('Error al restablecer la contraseña');
        }
    }

    /**
     * Cambiar contraseña (cuando el usuario está loggeado)
     */
    async cambiarContraseña(
        usuarioId: string,
        contraseñaActual: string,
        nuevaContraseña: string
    ): Promise<{ success: boolean; message: string }> {
        try {
            console.log('Cambiando contraseña para usuario:', usuarioId);

            // Buscar usuario en el sistema unificado
            const usuario = await Usuario.findById(usuarioId);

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
            const isCurrentPasswordValid = await bcrypt.compare(
                contraseñaActual,
                usuario.datos_personales.contraseña
            );

            if (!isCurrentPasswordValid) {
                return {
                    success: false,
                    message: 'La contraseña actual es incorrecta'
                };
            }

            // Hashear nueva contraseña
            const saltRounds = 12;
            const hashedPassword = await bcrypt.hash(nuevaContraseña, saltRounds);

            // Actualizar contraseña en el sistema unificado
            await Usuario.findByIdAndUpdate(
                usuarioId,
                {
                    'datos_personales.contraseña': hashedPassword,
                    fecha_actualizacion: new Date()
                }
            );

            console.log('Contraseña cambiada exitosamente para usuario:', usuarioId);

            return {
                success: true,
                message: 'Contraseña actualizada exitosamente'
            };

        } catch (error) {
            console.error('Error en cambiarContraseña:', error);
            throw new Error('Error al cambiar la contraseña');
        }
    }
}

export default new RestorePasswordService();