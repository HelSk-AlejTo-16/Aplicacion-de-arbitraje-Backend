"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const resend_1 = require("resend");
/**
 * Servicio dual de envío de correos electrónicos compatible con entorno
 * local (SMTP / Nodemailer) y servidores en la nube como Railway (Resend HTTP API,
 * ya que los puertos SMTP suelen estar restringidos en la nube).
 *
 * Prioridad:
 * 1. `RESEND_API_KEY` -> usa Resend
 * 2. `SMTP_HOST` + `SMTP_USER` + `SMTP_PASS` -> usa Nodemailer SMTP
 * 3. Ninguno -> no bloquea el arranque del servidor; registra advertencia
 */
class EmailService {
    constructor() {
        this.resend = null;
        this.smtpTransporter = null;
        this.from =
            process.env.EMAIL_FROM?.trim() ||
                (process.env.SMTP_USER
                    ? `"Bioprode Soporte" <${process.env.SMTP_USER}>`
                    : 'Bioprode <soporte@bioprode.org>');
        const resendKey = process.env.RESEND_API_KEY?.trim();
        if (resendKey) {
            this.resend = new resend_1.Resend(resendKey);
            console.log('✅ EmailService inicializado con Resend');
            return;
        }
        const smtpHost = process.env.SMTP_HOST?.trim();
        const smtpUser = process.env.SMTP_USER?.trim();
        const smtpPass = process.env.SMTP_PASS?.trim();
        if (smtpHost && smtpUser && smtpPass) {
            const smtpPort = Number(process.env.SMTP_PORT || 465);
            this.smtpTransporter = nodemailer_1.default.createTransport({
                host: smtpHost,
                port: smtpPort,
                secure: smtpPort === 465,
                auth: {
                    user: smtpUser,
                    pass: smtpPass,
                },
            });
            console.log(`✅ EmailService inicializado con SMTP (${smtpHost}:${smtpPort})`);
            return;
        }
        console.warn('⚠️ EmailService: no se configuró RESEND_API_KEY ni SMTP_*. El envío de correos está deshabilitado hasta configurar un proveedor.');
    }
    async sendEmail(params) {
        if (this.resend) {
            const { data, error } = await this.resend.emails.send({
                from: this.from,
                to: params.to,
                subject: params.subject,
                html: params.html,
            });
            if (error) {
                console.error('❌ Error enviando email con Resend:', error);
                throw new Error(`Error al enviar correo: ${error.message || 'Resend error'}`);
            }
            console.log('✅ Email enviado (Resend):', data?.id);
            return;
        }
        if (this.smtpTransporter) {
            const info = await this.smtpTransporter.sendMail({
                from: this.from,
                to: params.to,
                subject: params.subject,
                html: params.html,
            });
            console.log('✅ Email enviado (SMTP):', info.messageId);
            return;
        }
        throw new Error('Servicio de correo no configurado. Define RESEND_API_KEY o variables SMTP_HOST/SMTP_USER/SMTP_PASS.');
    }
    async enviarCorreoRecuperacion(correo, nombre, token) {
        try {
            await this.sendEmail({
                to: correo,
                subject: 'Recuperación de Contraseña - Bioprode',
                html: `
        <div style="
          font-family: 'Segoe UI', Arial, sans-serif;
          max-width: 600px;
          margin: 0 auto;
          background-color: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        ">
          <div style="background-color: #22c55e; padding: 20px; text-align: center;">
            <h2 style="color: white; margin: 0;">Recuperación de Contraseña, para el correo ${correo}</h2>
          </div>

          <div style="padding: 25px;">
            <p style="color: #374151; font-size: 16px;">Hola <strong>${nombre}</strong>,</p>

            <p style="color: #4b5563; font-size: 15px; line-height: 1.6;">
              Has solicitado restablecer tu contraseña en <strong>Bioprode</strong>. Usa el siguiente código para continuar con el proceso de recuperación:
            </p>

            <div style="
              background-color: #f97316;
              color: white;
              font-size: 22px;
              font-weight: bold;
              letter-spacing: 3px;
              text-align: center;
              padding: 15px;
              border-radius: 8px;
              margin: 25px 0;
            ">
              ${token}
            </div>

            <p style="color: #4b5563; font-size: 14px;">
              Este código expirará en <strong>1 hora</strong>. Si no solicitaste este cambio, puedes ignorar este mensaje.
            </p>

            <br>
            <p style="color: #6b7280; font-size: 14px; text-align: center;">
              Saludos,<br>
              <strong>El equipo de Bioprode</strong>
            </p>
          </div>
        </div>
      `,
            });
        }
        catch (error) {
            console.error('❌ Error en enviarCorreoRecuperacion:', error);
            throw error;
        }
    }
    async enviarCorreoConfirmacionCambio(correo) {
        try {
            await this.sendEmail({
                to: correo,
                subject: 'Contraseña Actualizada - Bioprode',
                html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Contraseña Actualizada para el correo de ${correo}</h2>
            <p>Tu contraseña ha sido actualizada exitosamente.</p>
            <p>Si no realizaste este cambio, por favor contacta con soporte inmediatamente.</p>
            <br>
            <p>Saludos,<br>El equipo de Bioprode</p>
          </div>
        `,
            });
        }
        catch (error) {
            console.error('❌ Error en enviarCorreoConfirmacionCambio:', error);
            throw error;
        }
    }
    async enviarCorreoBienvenida(correo, nombre, passwordTemporal) {
        try {
            await this.sendEmail({
                to: correo,
                subject: 'Bienvenido a Bioprode - Tu cuenta ha sido creada',
                html: `
        <div style="
          font-family: 'Segoe UI', Arial, sans-serif;
          max-width: 600px;
          margin: 0 auto;
          background-color: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        ">
          <div style="background-color: #22c55e; padding: 20px; text-align: center;">
            <h2 style="color: white; margin: 0;">¡Bienvenido a Bioprode ${correo}!</h2>
          </div>

          <div style="padding: 25px;">
            <p style="color: #374151; font-size: 16px;">Hola <strong>${nombre}</strong>,</p>

            <p style="color: #4b5563; font-size: 15px; line-height: 1.6;">
              Tu cuenta ha sido creada exitosamente. Para acceder por primera vez, hemos generado una contraseña temporal para ti.
            </p>

            <p style="color: #4b5563; font-size: 15px; line-height: 1.6;">
              Por seguridad, el sistema te pedirá cambiar esta contraseña en cuanto inicies sesión.
            </p>

            <div style="
              background-color: #f97316;
              color: white;
              font-size: 24px;
              font-weight: bold;
              letter-spacing: 3px;
              text-align: center;
              padding: 15px;
              border-radius: 8px;
              margin: 25px 0;
            ">
              ${passwordTemporal}
            </div>

            <p style="color: #4b5563; font-size: 14px;">
              Si tienes problemas para ingresar, contacta al administrador de tu organización.
            </p>

            <br>
            <p style="color: #6b7280; font-size: 14px; text-align: center;">
              Saludos,<br>
              <strong>El equipo de Bioprode</strong>
            </p>
          </div>
        </div>
      `,
            });
        }
        catch (error) {
            console.error('❌ Error en enviarCorreoBienvenida:', error);
            throw error;
        }
    }
}
exports.EmailService = EmailService;
exports.default = new EmailService();
