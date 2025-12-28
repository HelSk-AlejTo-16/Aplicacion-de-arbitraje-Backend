import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import Usuario, { IUsuario } from '../../models/BD/Usuario.model';
import { UsuarioBase } from '../../models/user_models/UsuarioBase.model';
import { UsuarioFactory } from '../../factories/user_factory/UsuarioFactory.factory';

interface LoginInput {
  correo: string;
  contraseña: string;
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
  private readonly ACCESS_TOKEN_EXPIRES = '15m'; // 15 minutos
  private readonly REFRESH_TOKEN_EXPIRES = '7d'; // 7 días
  private refreshTokens = new Map<string, string>(); // Almacena refresh tokens (en producción usa Redis)

  /**
   * Realiza el login para cualquier tipo de usuario
   */
  async loginUsuario(datos: LoginInput): Promise<LoginResponse> {
    const { correo, contraseña } = datos;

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

      // 6. Almacenar refresh token
      this.almacenarRefreshToken(usuario.id.toString(), tokens.refresh_token);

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
   * Refresca un access token usando un refresh token válido
   */
  async refreshAccessToken(refreshToken: string): Promise<Tokens> {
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
    } catch (error) {
      console.error('💥 Error refrescando token:', error);
      throw error;
    }
  }

  /**
   * Almacena un refresh token (en producción usar Redis)
   */
  private almacenarRefreshToken(usuarioId: string, refreshToken: string): void {
    this.refreshTokens.set(usuarioId, refreshToken);
  }

  /**
   * Revoca un refresh token (logout)
   */
  revocarRefreshToken(usuarioId: string): boolean {
    return this.refreshTokens.delete(usuarioId);
  }

  /**
   * Verifica un token con validación de tipo
   */
  verificarToken(token: string, expectedType?: 'access' | 'refresh'): JwtPayload {
    const secret = this.getJWTSecret();
    
    try {
      const payload = jwt.verify(token, secret) as JwtPayload;
      
      // Si se especifica un tipo esperado, validarlo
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