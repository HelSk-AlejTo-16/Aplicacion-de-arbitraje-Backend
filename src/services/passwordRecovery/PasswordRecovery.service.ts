// services/PasswordRecoveryService.ts
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import Usuario, { IUsuario } from '../../models/BD/Usuario.model';
import PasswordResetToken from '../../models/BD/PasswordResetToken';
import { EmailService } from './Email.service';

export class PasswordRecoveryService {
  private emailService: EmailService;

  constructor() {
    this.emailService = new EmailService();
  }

  /**
   * Solicitar recuperación de contraseña
   */
  async solicitarRecuperacion(correo: string): Promise<{ success: boolean; message: string }> {
    try {
      console.log('Solicitando recuperacion para:', correo);

      // Buscar usuario por correo en el sistema unificado
      const usuario = await Usuario.findOne({
        'datos_personales.correo': correo.toLowerCase(),
        estado: 'activo'
      }) as IUsuario | null;

      // BLOQUEO DE PARTICIPANTES: Si es participante, no permitir recuperacion
      if (usuario && usuario.tipo === 'participante') {
        console.log('Intento de recuperacion bloqueado para participante:', correo);
        return {
          success: true,
          message: 'Si el correo existe en nuestro sistema, recibiras un enlace para recuperar tu contraseña.'
        };
      }

      // BLOQUEO DE USUARIOS SIN CONTRASEÑA: Si no tiene contraseña, no permitir recuperacion
      // if (usuario && !usuario.datos_personales.contraseña) {
      //   console.log('Usuario sin contraseña configurada:', correo);
      //   return {
      //     success: true,
      //     message: 'Si el correo existe en nuestro sistema, recibiras un enlace para recuperar tu contraseña.'
      //   };
      // }

      console.log('Usuario encontrado para recuperacion:', usuario ? `${usuario.datos_personales.nombre} (${usuario.tipo})` : 'No encontrado');

      // Si no existe el usuario o es participante, devolver mensaje generico por seguridad
      if (!usuario) {
        return {
          success: true,
          message: 'Si el correo existe en nuestro sistema, recibiras un enlace para recuperar tu contraseña.'
        };
      }

      // Generar token unico
      const token = crypto.randomBytes(4).toString('hex').slice(0, 8);
      const expiresAt = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 hora

      // Invalidar tokens anteriores no utilizados
      await PasswordResetToken.updateMany(
        {
          usuario_id: usuario._id,
          used: false
        },
        {
          used: true
        }
      );

      // Crear nuevo token
      const resetToken = new PasswordResetToken({
        usuario_id: usuario._id,
        token,
        expires_at: expiresAt,
        usuario_tipo: usuario.tipo
      });

      await resetToken.save();

      // Enviar correo con enlace de recuperacion
      await this.emailService.enviarCorreoRecuperacion(
        correo,
        usuario.datos_personales.nombre,
        token
      );

      console.log('Correo de recuperacion enviado a:', correo);

      return {
        success: true,
        message: 'Si el correo existe en nuestro sistema, recibiras un enlace para recuperar tu contraseña.'
      };

    } catch (error) {
      console.error('Error en solicitarRecuperacion:', error);
      throw new Error('Error al procesar la solicitud de recuperacion');
    }
  }

  /**
   * Validar token de recuperacion
   */
  async validarToken(token: string): Promise<{
    valid: boolean;
    message: string;
    usuario_id?: string;
    usuario_tipo?: string;
    email?: string;
    success: boolean;
  }> {
    try {
      console.log('Validando token:', token);

      const resetToken = await PasswordResetToken.findOne({
        token,
        used: false,
        expires_at: { $gt: new Date() }
      });
      console.log(resetToken);

      if (!resetToken) {
        console.log('Token no valido o expirado:', token);
        return {
          valid: false,
          message: 'El enlace de recuperacion es invalido o ha expirado.',
          success: false
        };
      }

      // Obtener el usuario del sistema unificado
      const usuario = await Usuario.findById(resetToken.usuario_id);

      if (!usuario) {
        console.log('Usuario no encontrado para token:', token);
        return {
          valid: false,
          message: 'Usuario no encontrado.',
          success: false
        };
      }

      // VERIFICACION EXTRA: Asegurar que no sea participante
      if (usuario.tipo === 'participante') {
        console.log('Token pertenece a participante, acceso denegado:', token);
        return {
          valid: false,
          message: 'El enlace de recuperacion es invalido o ha expirado.',
          success: false
        };
      }

      // VERIFICACION EXTRA: Asegurar que tenga contraseña configurada
      // if (!usuario.datos_personales.contraseña) {
      //   console.log('Usuario sin contraseña configurada:', usuario.datos_personales.correo);
      //   return {
      //     valid: false,
      //     message: 'El enlace de recuperacion es invalido o ha expirado.',
      //     success: false
      //   };
      // }

      const email = usuario.datos_personales.correo || '';

      if (!email) {
        console.log('No se pudo obtener el email del usuario');
        return {
          valid: false,
          message: 'No se pudo obtener el email del usuario.',
          success: false
        };
      }

      console.log('Token valido para:', email, `(${usuario.tipo})`);

      return {
        valid: true,
        message: 'Token valido',
        usuario_id: resetToken.usuario_id.toString(),
        usuario_tipo: usuario.tipo,
        email: email,
        success: true
      };

    } catch (error) {
      console.error('Error en validarToken:', error);
      return {
        valid: false,
        success: false,
        message: 'Error al validar el token'
      };
    }
  }
}

export default new PasswordRecoveryService();