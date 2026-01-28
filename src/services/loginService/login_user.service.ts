// src/services/auth/login.service.ts
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import Usuario, { IUsuario } from '../../models/BD/Usuario.model';
import RefreshToken from '../../models/BD/RefreshToken.model';
import { UsuarioFactory } from '../../factories/user_factory/UsuarioFactory.factory';

interface LoginInput {
  correo: string;
  contraseña: string;
  deviceInfo?: {
    userAgent?: string;
    ip?: string;
    device?: string;
  };
}

interface LoginResponse {
  message: string;
  success: boolean;
  usuario: Partial<IUsuario>;
  access_token: string;
  refresh_token: string;
}

interface Tokens {
  access_token: string;
  refresh_token: string;
}

interface JwtPayload {
  usuarioId: string;
  tipo: string;
  correo?: string;
  clave_organizacion: string;
  tokenType?: 'access' | 'refresh';
}

class LoginService {
  private readonly ACCESS_TOKEN_EXPIRES = '120m'; // 15 minutos
  private readonly REFRESH_TOKEN_EXPIRES = '7d'; // 7 días
  private readonly REFRESH_TOKEN_TTL_DAYS = 7;

  /**
   * Realiza el login para cualquier tipo de usuario
   */
  async loginUsuario(datos: LoginInput): Promise<LoginResponse> {
    const { correo, contraseña, deviceInfo } = datos;

    try {
      console.log('🔐 Intentando login para:', correo);

      // 1. Validar que vengan los datos
      if (!correo || !contraseña) {
        throw new Error('Correo y contraseña son requeridos');
      }

      // 2. Buscar usuario por correo
      const usuario = await Usuario.findOne({
        'datos_personales.correo': correo.toLowerCase().trim()
      }) as IUsuario | null;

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

      const contraseñaValida = await bcrypt.compare(
        contraseña,
        usuario.datos_personales.contraseña
      );

      if (!contraseñaValida) {
        console.log('❌ Contraseña incorrecta');
        throw new Error('Credenciales inválidas');
      }

      // 5. Generar tokens
      const tokens = this.generarTokens(usuario);

      // 6. Almacenar refresh token en MongoDB
      await this.almacenarRefreshToken(
        usuario.id.toString(),
        tokens.refresh_token,
        deviceInfo
      );

      // 7. Crear usuario con la clase correspondiente
      const usuarioInstancia = UsuarioFactory.crearUsuario(usuario.tipo, usuario);

      console.log('✅ Login exitoso para:', usuario.tipo);
      
      return {
        message: 'Login exitoso',
        success: true,
        usuario: usuarioInstancia,
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token
      };

    } catch (error) {
      console.error('💥 Error en loginService:', error);
      throw error;
    }
  }

  /**
   * Genera access y refresh tokens
   */
  private generarTokens(usuario: IUsuario): Tokens {
    const usuarioId = this.obtenerIdComoString(usuario._id);
    
    // Access Token
    const accessPayload: JwtPayload = {
      usuarioId,
      tipo: usuario.tipo,
      correo: usuario.datos_personales.correo,
      clave_organizacion: usuario.clave_organizacion,
      tokenType: 'access'
    };

    // Refresh Token
    const refreshPayload: JwtPayload = {
      usuarioId,
      tipo: usuario.tipo,
      clave_organizacion: usuario.clave_organizacion,
      tokenType: 'refresh'
    };

    const secret = this.getJWTSecret();
    
    const access_token = jwt.sign(accessPayload, secret, {
      expiresIn: this.ACCESS_TOKEN_EXPIRES
    });

    const refresh_token = jwt.sign(refreshPayload, secret, {
      expiresIn: this.REFRESH_TOKEN_EXPIRES
    });

    return { access_token, refresh_token };
  }

  /**
   * Almacena refresh token en MongoDB
   */
  private async almacenarRefreshToken(
    usuarioId: string,
    refreshToken: string,
    deviceInfo?: {
      userAgent?: string;
      ip?: string;
      device?: string;
    }
  ): Promise<void> {
    try {
      // Calcular fecha de expiración (7 días desde ahora)
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + this.REFRESH_TOKEN_TTL_DAYS);

      // Primero, eliminar cualquier token anterior del mismo usuario
      // (opcional: puedes permitir múltiples sesiones comentando esta línea)
      await RefreshToken.deleteMany({ usuarioId: new Types.ObjectId(usuarioId) });

      // Crear nuevo refresh token
      await RefreshToken.create({
        usuarioId: new Types.ObjectId(usuarioId),
        token: refreshToken,
        expiresAt,
        deviceInfo: deviceInfo || {},
      });

      console.log(`✅ Refresh token almacenado en MongoDB para usuario: ${usuarioId}`);
    } catch (error) {
      console.error('❌ Error almacenando refresh token:', error);
      throw new Error('Error almacenando sesión');
    }
  }

  /**
   * Obtiene refresh token de MongoDB
   */
  private async obtenerRefreshToken(usuarioId: string): Promise<string | null> {
    try {
      const tokenDoc = await RefreshToken.findOne({
        usuarioId: new Types.ObjectId(usuarioId),
        expiresAt: { $gt: new Date() }, // Solo tokens no expirados
      }).sort({ createdAt: -1 }); // Obtener el más reciente

      return tokenDoc ? tokenDoc.token : null;
    } catch (error) {
      console.error('❌ Error obteniendo refresh token:', error);
      return null;
    }
  }

  /**
   * Verifica si un refresh token existe y es válido
   */
  private async verificarRefreshTokenEnDB(
    usuarioId: string,
    token: string
  ): Promise<boolean> {
    try {
      const tokenDoc = await RefreshToken.findOne({
        usuarioId: new Types.ObjectId(usuarioId),
        token,
        expiresAt: { $gt: new Date() }, // Verificar que no haya expirado
      });

      return !!tokenDoc;
    } catch (error) {
      console.error('❌ Error verificando refresh token:', error);
      return false;
    }
  }

  /**
   * Refresca un access token usando un refresh token válido
   */
  async refreshAccessToken(refreshToken: string): Promise<Tokens> {
    try {
      // 1. Verificar que el refresh token JWT sea válido
      const payload = this.verificarToken(refreshToken, 'refresh');
      
      // 2. Verificar que el token sea del tipo correcto
      if (payload.tokenType !== 'refresh') {
        throw new Error('Tipo de token inválido');
      }

      // 3. Verificar que el refresh token exista en la base de datos
      const tokenValido = await this.verificarRefreshTokenEnDB(
        payload.usuarioId,
        refreshToken
      );

      if (!tokenValido) {
        throw new Error('Refresh token inválido o expirado');
      }

      // 4. Obtener usuario para verificar que sigue activo
      const usuario = await this.obtenerUsuarioPorId(payload.usuarioId);
      if (!usuario || usuario.estado !== 'activo') {
        // Limpiar token inválido
        await this.revocarRefreshToken(payload.usuarioId);
        throw new Error('Usuario no encontrado o inactivo');
      }

      // 5. Generar nuevos tokens
      const newTokens = this.generarTokens(usuario);

      // 6. Reemplazar el refresh token antiguo con el nuevo en MongoDB
      await this.reemplazarRefreshToken(
        payload.usuarioId,
        refreshToken,
        newTokens.refresh_token
      );

      console.log('✅ Tokens refrescados exitosamente');

      return newTokens;
    } catch (error) {
      console.error('💥 Error refrescando token:', error);
      throw error;
    }
  }

  /**
   * Reemplaza un refresh token antiguo con uno nuevo
   */
  private async reemplazarRefreshToken(
    usuarioId: string,
    oldToken: string,
    newToken: string
  ): Promise<void> {
    try {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + this.REFRESH_TOKEN_TTL_DAYS);

      // Actualizar el token existente
      const result = await RefreshToken.findOneAndUpdate(
        {
          usuarioId: new Types.ObjectId(usuarioId),
          token: oldToken,
        },
        {
          token: newToken,
          expiresAt,
          updatedAt: new Date(),
        },
        { new: true }
      );

      if (!result) {
        // Si no existe, crear uno nuevo
        await this.almacenarRefreshToken(usuarioId, newToken);
      }
    } catch (error) {
      console.error('❌ Error reemplazando refresh token:', error);
      throw new Error('Error actualizando sesión');
    }
  }

  /**
   * Revoca un refresh token (logout)
   */
  async revocarRefreshToken(usuarioId: string): Promise<boolean> {
    try {
      const result = await RefreshToken.deleteMany({
        usuarioId: new Types.ObjectId(usuarioId),
      });

      console.log(`🔓 ${result.deletedCount} refresh token(s) revocado(s) para usuario: ${usuarioId}`);
      return (result.deletedCount || 0) > 0;
    } catch (error) {
      console.error('❌ Error revocando refresh token:', error);
      return false;
    }
  }

  /**
   * Revoca todos los tokens de un usuario (útil para cambio de contraseña)
   */
  async revocarTodosLosTokens(usuarioId: string): Promise<void> {
    await this.revocarRefreshToken(usuarioId);
  }

  /**
   * Obtiene todas las sesiones activas de un usuario
   */
  async obtenerSesionesActivas(usuarioId: string): Promise<Array<{
    token: string;
    createdAt: Date;
    expiresAt: Date;
    deviceInfo?: any;
  }>> {
    try {
      const tokens = await RefreshToken.find({
        usuarioId: new Types.ObjectId(usuarioId),
        expiresAt: { $gt: new Date() },
      })
        .select('token createdAt expiresAt deviceInfo')
        .sort({ createdAt: -1 });

      return tokens.map(t => ({
        token: t.token.substring(0, 20) + '...', // Solo mostrar inicio del token
        createdAt: t.createdAt,
        expiresAt: t.expiresAt,
        deviceInfo: t.deviceInfo,
      }));
    } catch (error) {
      console.error('❌ Error obteniendo sesiones activas:', error);
      return [];
    }
  }

  /**
   * Revoca una sesión específica
   */
  async revocarSesionEspecifica(usuarioId: string, token: string): Promise<boolean> {
    try {
      const result = await RefreshToken.deleteOne({
        usuarioId: new Types.ObjectId(usuarioId),
        token,
      });

      return (result.deletedCount || 0) > 0;
    } catch (error) {
      console.error('❌ Error revocando sesión específica:', error);
      return false;
    }
  }

  /**
   * Limpia tokens expirados manualmente (puede ejecutarse con un cron job)
   */
  async limpiarTokensExpirados(): Promise<number> {
    try {
      const result = await RefreshToken.deleteMany({
        expiresAt: { $lt: new Date() },
      });

      const count = result.deletedCount || 0;
      if (count > 0) {
        console.log(`🧹 ${count} refresh tokens expirados limpiados`);
      }
      return count;
    } catch (error) {
      console.error('❌ Error limpiando tokens expirados:', error);
      return 0;
    }
  }

  /**
   * Obtiene estadísticas de tokens
   */
  async obtenerEstadisticasTokens(): Promise<{
    totalTokens: number;
    tokensActivos: number;
    tokensExpirados: number;
    usuariosConSesion: number;
  }> {
    try {
      const now = new Date();
      
      const [totalTokens, tokensActivos, usuariosUnicos] = await Promise.all([
        RefreshToken.countDocuments(),
        RefreshToken.countDocuments({ expiresAt: { $gt: now } }),
        RefreshToken.distinct('usuarioId', { expiresAt: { $gt: now } }),
      ]);

      return {
        totalTokens,
        tokensActivos,
        tokensExpirados: totalTokens - tokensActivos,
        usuariosConSesion: usuariosUnicos.length,
      };
    } catch (error) {
      console.error('❌ Error obteniendo estadísticas:', error);
      return {
        totalTokens: 0,
        tokensActivos: 0,
        tokensExpirados: 0,
        usuariosConSesion: 0,
      };
    }
  }

  /**
   * Verifica un token con validación de tipo
   */
  verificarToken(token: string, expectedType?: 'access' | 'refresh'): JwtPayload {
    const secret = this.getJWTSecret();
    
    try {
      const payload = jwt.verify(token, secret) as JwtPayload;
      
      if (expectedType && payload.tokenType !== expectedType) {
        throw new Error(`Token tipo '${payload.tokenType}' no es válido para esta operación`);
      }
      
      return payload;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error('Token expirado');
      } else if (error instanceof jwt.JsonWebTokenError) {
        throw new Error('Token inválido');
      }
      throw new Error('Error verificando token');
    }
  }

  /**
   * Verifica específicamente un access token
   */
  verificarAccessToken(token: string): JwtPayload {
    return this.verificarToken(token, 'access');
  }

  /**
   * Método seguro para obtener el ID como string
   */
  private obtenerIdComoString(id: any): string {
    if (typeof id === 'string') {
      return id;
    } else if (id && typeof id.toString === 'function') {
      return id.toString();
    } else {
      console.error('❌ ID inválido:', id);
      throw new Error('ID de usuario inválido');
    }
  }

  /**
   * Obtiene el secreto JWT
   */
  private getJWTSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET no está configurado en las variables de entorno');
    }
    return secret;
  }

  /**
   * Obtiene un usuario por su ID sin la contraseña
   */
  async obtenerUsuarioPorId(id: string): Promise<IUsuario | null> {
    const usuario = await Usuario.findById(id).select('-datos_personales.contraseña');
    return usuario;
  }

  /**
   * Verifica si un usuario existe y está activo
   */
  async verificarUsuarioActivo(correo: string): Promise<boolean> {
    const usuario = await Usuario.findOne({
      'datos_personales.correo': correo.toLowerCase().trim(),
      estado: 'activo'
    }) as IUsuario | null;
    return !!usuario;
  }

  /**
   * Obtiene usuario por correo
   */
  async obtenerUsuarioPorCorreo(correo: string): Promise<IUsuario | null> {
    return await Usuario.findOne({
      'datos_personales.correo': correo.toLowerCase().trim()
    });
  }
}

export default new LoginService();