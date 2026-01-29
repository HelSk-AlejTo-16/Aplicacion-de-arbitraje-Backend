// middleware/auth.middleware.ts
import { Request, Response, NextFunction } from 'express';
import loginService from '../../services/loginService/login_user.service';

// Tipos de usuario permitidos en el sistema
export enum TipoUsuario {
  ORGANIZADOR = 'organizador',
  PARTICIPANTE = 'participante',
  ENTRENADOR = 'entrenador',
  ARBITRO = 'arbitro'
}
// Extender el tipo Request para incluir usuario unificado
declare global {
  namespace Express {
    interface Request {
      usuario?: {
        usuarioId: string;
        tipo: string;
        correo?: string;
        clave_organizacion: string;
        datos_especificos?: any;
      };
    }
  }
}

export const verificarTokenMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // 1. Obtener token del header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ 
        success: false,
        error: 'Token de autenticación no proporcionado' 
      });
      return;
    }

    const token = authHeader.split(' ')[1];

    // 2. Verificar y decodificar access token
    const decoded = loginService.verificarAccessToken(token);

    // 3. Verificar que el usuario siga activo y obtener datos actualizados
    const usuario = await loginService.obtenerUsuarioPorId(decoded.usuarioId);
    
    if (!usuario) {
      res.status(401).json({ 
        success: false,
        error: 'Usuario no encontrado' 
      });
      return;
    }

    if (usuario.estado !== 'activo') {
      res.status(401).json({ 
        success: false,
        error: `La cuenta está ${usuario.estado}. Contacta al administrador` 
      });
      return;
    }

    // 4. Agregar datos al request
    req.usuario = {
      usuarioId: decoded.usuarioId,
      tipo: decoded.tipo,
      correo: decoded.correo,
      clave_organizacion: decoded.clave_organizacion,
      datos_especificos: usuario.datos_especificos
    };

    next();
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes('expirado')) {
        res.status(401).json({ 
          success: false,
          error: 'Token expirado. Usa el refresh token para obtener uno nuevo',
          code: 'TOKEN_EXPIRED'
        });
      } else {
        res.status(401).json({ 
          success: false,
          error: error.message 
        });
      }
    } else {
      res.status(401).json({ 
        success: false,
        error: 'Token inválido' 
      });
    }
  }
};
/**
 * Middleware unificado para verificar roles
 * @param rolesPermitidos - Array de roles que pueden acceder o un solo rol
 * 
 * @example
 * // Un solo rol
 * requireRole(TipoUsuario.ORGANIZADOR)
 * requireRole('organizador')
 * 
 * // Múltiples roles
 * requireRole([TipoUsuario.ORGANIZADOR, TipoUsuario.ENTRENADOR])
 * requireRole(['organizador', 'entrenador'])
 */
export const requireRole = (rolesPermitidos: string | string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.usuario) {
      res.status(401).json({ 
        success: false,
        error: 'Usuario no autenticado' 
      });
      return;
    }

    // Normalizar a array si viene un solo string
    const roles = Array.isArray(rolesPermitidos) ? rolesPermitidos : [rolesPermitidos];

    if (!roles.includes(req.usuario.tipo)) {
      res.status(403).json({ 
        success: false,
        error: `Acceso denegado. Se requiere uno de los siguientes roles: ${roles.join(', ')}` 
      });
      return;
    }

    next();
  };
};

/**
 * Middleware para verificar si el usuario pertenece a una organización específica
 */
export const requireMismaOrganizacion = (req: Request, res: Response, next: NextFunction) => {
  if (!req.usuario) {
    res.status(401).json({ 
      success: false,
      error: 'Usuario no autenticado' 
    });
    return;
  }

  // Si la ruta tiene un parámetro de organización, verificar que coincida
  const organizacionParam = req.params.organizadorId || req.params.clave_organizacion;
  
  if (organizacionParam && organizacionParam !== req.usuario.clave_organizacion) {
    res.status(403).json({ 
      success: false,
      error: 'Acceso denegado. No perteneces a esta organización' 
    });
    return;
  }

  next();
};

/**
 * Middleware para verificar si el usuario es dueño del recurso o tiene permisos de admin
 * @param rolesAdmin - Roles que tienen permisos de administrador (por defecto: organizador)
 * @param paramName - Nombre del parámetro a comparar con usuarioId (por defecto: 'id')
 */
export const requireOwnerOrAdmin = (
  rolesAdmin: string[] = [TipoUsuario.ORGANIZADOR],
  paramName: string = 'id'
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.usuario) {
      res.status(401).json({ 
        success: false, 
        error: 'No autenticado' 
      });
      return;
    }

    const usuarioId = req.usuario.usuarioId;
    const rolUsuario = req.usuario.tipo;
    const recursoId = req.params[paramName];

    // Si es admin, puede acceder
    if (rolesAdmin.includes(rolUsuario)) {
      return next();
    }

    // Si es el dueño del recurso, puede acceder
    if (usuarioId === recursoId) {
      return next();
    }

    // No tiene permisos
    res.status(403).json({ 
      success: false, 
      error: 'No tienes permiso para acceder a este recurso' 
    });
  };
};

/**
 * Middleware que combina autenticación y verificación de rol
 * Es un atajo para no tener que usar ambos middlewares por separado
 * 
 * @example
 * router.get('/admin/reportes', authRole('organizador'), controller);
 * router.get('/eventos', authRole(['participante', 'entrenador']), controller);
 */
export const authRole = (rolesPermitidos: string | string[]) => {
  return [
    verificarTokenMiddleware,
    requireRole(rolesPermitidos)
  ];
};

/**
 * Middleware que combina autenticación, rol y organización
 * 
 * @example
 * router.get('/org/:clave_organizacion/eventos', 
 *   authRoleOrg('participante'), 
 *   controller
 * );
 */
export const authRoleOrg = (rolesPermitidos: string | string[]) => {
  return [
    verificarTokenMiddleware,
    requireRole(rolesPermitidos),
    requireMismaOrganizacion
  ];
};