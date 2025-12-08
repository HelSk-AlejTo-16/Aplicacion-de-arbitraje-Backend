// services/loginService/login.service.ts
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
  jwt_refresh_token: string;
  jwt_token: string;
}

interface JwtPayload {
  usuarioId: string;
  tipo: string;
  correo?: string;
  clave_organizacion: string;
}

class LoginService {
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

      // 2. Buscar usuario por correo en datos_personales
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

      // 5. Generar JWT
      const token = this.generarToken(usuario);

      // 6. Crear usuario con la clase correspondiente
      const usuarioInstancia = UsuarioFactory.crearUsuario(usuario.tipo, usuario);

      console.log('✅ Login exitoso para:', usuario.datos_personales.correo);
      
      return {
        message: 'Login exitoso',
        success: true,
        usuario: usuarioInstancia,
        jwt_refresh_token: token,
        jwt_token: token
      };

    } catch (error) {
      console.error('💥 Error en loginService:', error);
      throw error;
    }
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
   * Genera el token JWT
   */
  private generarToken(usuario: IUsuario): string {
    console.log('🔑 Generando token con:', {
      usuarioId: this.obtenerIdComoString(usuario._id),
      tipo: usuario.tipo,
      correo: usuario.datos_personales.correo,
      clave_organizacion: usuario.clave_organizacion
    });

    const payload: JwtPayload = {
      usuarioId: this.obtenerIdComoString(usuario._id),
      tipo: usuario.tipo,
      correo: usuario.datos_personales.correo,
      clave_organizacion: usuario.clave_organizacion
    };

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET no está configurado en las variables de entorno');
    }

    return jwt.sign(payload, secret, {
      expiresIn: '24h'
    });
  }

  /**
   * Verifica y decodifica un token JWT
   */
  verificarToken(token: string): JwtPayload {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET no está configurado');
    }

    try {
      return jwt.verify(token, secret) as JwtPayload;
    } catch (error) {
      throw new Error('Token inválido o expirado');
    }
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
   * Obtiene usuario por correo (útil para verificación)
   */
  async obtenerUsuarioPorCorreo(correo: string): Promise<IUsuario | null> {
    return await Usuario.findOne({
      'datos_personales.correo': correo.toLowerCase().trim()
    });
  }
}

export default new LoginService();