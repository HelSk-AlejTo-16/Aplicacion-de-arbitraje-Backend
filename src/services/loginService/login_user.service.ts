// services/loginService/login.service.ts
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import Usuario, { IUsuario } from '../../models/BD/Usuario.model';

interface LoginInput {
  correo: string;
  contraseña: string;
}

interface LoginResponse {
  message: string;
  success: boolean;
  usuario: {
    id: string;
    tipo: string;
    clave_organizacion: string;
    correo?: string;
    nombre: string;
    apellido_p: string;
    apellido_m: string;
    estado: string;
    user_rol: string;
    jwt_token: string;
    jwt_refresh_token: string;
    avatar_url?: string;
    datos_especificos?: any;
    debe_cambiar_contraseña?: boolean;
  };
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

      console.log('👤 Usuario encontrado:', usuario ? 'Sí' : 'No');

      if (!usuario) {
        console.log('❌ Usuario no encontrado para correo:', correo);
        throw new Error('Credenciales inválidas');
      }

      console.log('📋 Datos del usuario:', {
        id: usuario._id,
        tipo: usuario.tipo,
        clave_organizacion: (usuario as any).clave_organizacion,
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
   * Filtra y adapta los datos específicos según el tipo de usuario
   */
  private filtrarDatosEspecificos(usuario: IUsuario): any {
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
          equipos_activos: usuario.datos_especificos.equipos?.filter((equipo: any) =>
            equipo.estado === 'activo'
          ).length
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
  private generarToken(usuario: IUsuario): string {
    // CORRECCIÓN: Obtener clave_organizacion correctamente
    let claveOrganizacion: string;

    if (usuario.tipo === 'organizador') {
      // Para organizador, está en datos_especificos
      claveOrganizacion = usuario.datos_especificos?.clave_organizacion || 'ORG001';
    } else {
      // Para otros tipos, está en el nivel raíz
      claveOrganizacion = (usuario as any).clave_organizacion || 'ORG001';
    }

    console.log('🔑 Generando token con:', {
      usuarioId: this.obtenerIdComoString(usuario._id),
      tipo: usuario.tipo,
      correo: usuario.datos_personales.correo,
      clave_organizacion: claveOrganizacion
    });

    const payload: JwtPayload = {
      usuarioId: this.obtenerIdComoString(usuario._id), // ✅ Usar método seguro
      tipo: usuario.tipo,
      correo: usuario.datos_personales.correo,
      clave_organizacion: claveOrganizacion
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