"use strict";
// // services/EmailService.ts
// import nodemailer from 'nodemailer';
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
// export class EmailService {
//   private transporter;
// constructor() {
// this.transporter = nodemailer.createTransport({
//   host: process.env.SMTP_HOST,
//   port: parseInt(process.env.SMTP_PORT || '465'),
//   secure: true, // true para 465, false para 587
//   auth: {
//     user: process.env.SMTP_USER,
//     pass: process.env.SMTP_PASS,
//   },
//   // 🛡️ Parámetros de estabilidad para Railway
//   connectionTimeout: 10000, // 10 segundos para conectar
//   greetingTimeout: 10000,   // 10 segundos para esperar el saludo del servidor
//   socketTimeout: 15000,     // 15 segundos de inactividad
//   tls: {
//     // Evita que la conexión se caiga si el certificado SSL tiene discrepancias
//     rejectUnauthorized: false 
//   }
// });
//   }
//   async enviarCorreoRecuperacion(
//     correo: string,
//     nombre: string,
//     token: string
//   ): Promise<void> {
//     const mailOptions = {
//       from: `"Bioprode Soporte" <${process.env.SMTP_USER}>`,
//       to: correo,
//       subject: 'Recuperación de Contraseña - Bioprode',
//       html: `
//       <div style="
//         font-family: 'Segoe UI', Arial, sans-serif;
//         max-width: 600px;
//         margin: 0 auto;
//         background-color: #f9fafb;
//         border: 1px solid #e5e7eb;
//         border-radius: 10px;
//         overflow: hidden;
//         box-shadow: 0 2px 8px rgba(0,0,0,0.05);
//       ">
//         <div style="background-color: #22c55e; padding: 20px; text-align: center;">
//           <h2 style="color: white; margin: 0;">Recuperación de Contraseña</h2>
//         </div>
//         <div style="padding: 25px;">
//           <p style="color: #374151; font-size: 16px;">Hola <strong>${nombre}</strong>,</p>
//           <p style="color: #4b5563; font-size: 15px; line-height: 1.6;">
//             Has solicitado restablecer tu contraseña en <strong>Bioprode</strong>. Usa el siguiente código para continuar con el proceso de recuperación:
//           </p>
//           <div style="
//             background-color: #f97316;
//             color: white;
//             font-size: 22px;
//             font-weight: bold;
//             letter-spacing: 3px;
//             text-align: center;
//             padding: 15px;
//             border-radius: 8px;
//             margin: 25px 0;
//           ">
//             ${token}
//           </div>
//           <p style="color: #4b5563; font-size: 14px;">
//             Este código expirará en <strong>1 hora</strong>. Si no solicitaste este cambio, puedes ignorar este mensaje.
//           </p>
//           <br>
//           <p style="color: #6b7280; font-size: 14px; text-align: center;">
//             Saludos,<br>
//             <strong>El equipo de Bioprode</strong>
//           </p>
//         </div>
//       </div>
//     `,
//     };
//     await this.transporter.sendMail(mailOptions);
//   }
//   async enviarCorreoConfirmacionCambio(correo: string): Promise<void> {
//     const mailOptions = {
//       from: `"Bioprode Soporte" <${process.env.SMTP_USER}>`,
//       to: correo,
//       subject: 'Contraseña Actualizada - Tu Organización',
//       html: `
//         <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
//           <h2 style="color: #333;">Contraseña Actualizada</h2>
//           <p>Tu contraseña ha sido actualizada exitosamente.</p>
//           <p>Si no realizaste este cambio, por favor contacta con soporte inmediatamente.</p>
//           <br>
//           <p>Saludos,<br>El equipo de Tu Organización</p>
//         </div>
//       `,
//     };
//     await this.transporter.sendMail(mailOptions);
//   }
//   async enviarCorreoBienvenida(
//     correo: string,
//     nombre: string,
//     passwordTemporal: string,
//   ): Promise<void> {
//     const mailOptions = {
//       from: `"Bioprode Soporte" <${process.env.SMTP_USER}>` || '"Biprode Soporte" <no-reply@bioprode.com',
//       to: correo,
//       subject: 'Bienvenido a Bioprode - Tu cuenta ha sido creada',
//       html: `
//       <div style="
//         font-family: 'Segoe UI', Arial, sans-serif;
//         max-width: 600px;
//         margin: 0 auto;
//         background-color: #f9fafb;
//         border: 1px solid #e5e7eb;
//         border-radius: 10px;
//         overflow: hidden;
//         box-shadow: 0 2px 8px rgba(0,0,0,0.05);
//       ">
//         <div style="background-color: #22c55e; padding: 20px; text-align: center;">
//           <h2 style="color: white; margin: 0;">¡Bienvenido a Bioprode!</h2>
//         </div>
//         <div style="padding: 25px;">
//           <p style="color: #374151; font-size: 16px;">Hola <strong>${nombre}</strong>,</p>
//           <p style="color: #4b5563; font-size: 15px; line-height: 1.6;">
//             Tu cuenta ha sido creada exitosamente. Para acceder por primera vez, hemos generado una contraseña temporal para ti.
//           </p>
//           <p style="color: #4b5563; font-size: 15px; line-height: 1.6;">
//             Por seguridad, el sistema te pedirá cambiar esta contraseña en cuanto inicies sesión.
//           </p>
//           <div style="
//             background-color: #f97316;
//             color: white;
//             font-size: 24px;
//             font-weight: bold;
//             letter-spacing: 3px;
//             text-align: center;
//             padding: 15px;
//             border-radius: 8px;
//             margin: 25px 0;
//           ">
//             ${passwordTemporal} </div>
//           <p style="color: #4b5563; font-size: 14px;">
//             Si tienes problemas para ingresar, contacta al administrador de tu organización.
//           </p>
//           <br>
//           <p style="color: #6b7280; font-size: 14px; text-align: center;">
//             Saludos,<br>
//             <strong>El equipo de Bioprode</strong>
//           </p>
//         </div>
//       </div>
//     `,
//     };
//     await this.transporter.sendMail(mailOptions);
//   }
// }
// export default new EmailService();
// services/EmailService.ts
const resend_1 = require("resend");
//Cmabioos
class EmailService {
    constructor() {
        this.from = 'Bioprode <soporte@bioprode.org>';
        this.resend = new resend_1.Resend(process.env.RESEND_API_KEY);
        console.log('✅ Resend Email Service inicializado');
    }
    async enviarCorreoRecuperacion(correo, nombre, token) {
        try {
            const { data, error } = await this.resend.emails.send({
                from: this.from,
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
            if (error) {
                console.error('❌ Error enviando email de recuperación:', error);
                throw new Error('Error al enviar email de recuperación');
            }
            console.log('✅ Email de recuperación enviado:', data?.id);
        }
        catch (error) {
            console.error('❌ Error en enviarCorreoRecuperacion:', error);
            throw error;
        }
    }
    async enviarCorreoConfirmacionCambio(correo) {
        try {
            const { data, error } = await this.resend.emails.send({
                from: this.from,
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
            if (error) {
                console.error('❌ Error enviando confirmación de cambio:', error);
                throw new Error('Error al enviar email de confirmación');
            }
            console.log('✅ Email de confirmación enviado:', data?.id);
        }
        catch (error) {
            console.error('❌ Error en enviarCorreoConfirmacionCambio:', error);
            throw error;
        }
    }
    async enviarCorreoBienvenida(correo, nombre, passwordTemporal) {
        try {
            const { data, error } = await this.resend.emails.send({
                from: this.from,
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
            if (error) {
                console.error('❌ Error enviando email de bienvenida:', error);
                throw new Error('Error al enviar email de bienvenida');
            }
            console.log('✅ Email de bienvenida enviado:', data?.id);
        }
        catch (error) {
            console.error('❌ Error en enviarCorreoBienvenida:', error);
            throw error;
        }
    }
}
exports.EmailService = EmailService;
exports.default = new EmailService();
