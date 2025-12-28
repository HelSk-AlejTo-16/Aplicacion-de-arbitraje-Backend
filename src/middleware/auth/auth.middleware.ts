// middleware/auth.middleware.ts
import { Request, Response, NextFunction } from 'express';
import loginService from '../../services/loginService/login_user.service';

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
 * Middleware para verificar tipos específicos de usuario
 */
export const requireTipoUsuario = (tiposPermitidos: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.usuario) {
      res.status(401).json({ 
        success: false,
        error: 'Usuario no autenticado' 
      });
      return;
    }

    if (!tiposPermitidos.includes(req.usuario.tipo)) {
      res.status(403).json({ 
        success: false,
        error: `Acceso denegado. Se requiere uno de los siguientes tipos: ${tiposPermitidos.join(', ')}` 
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

  // Si la ruta tiene un parámetro de organizador, verificar que coincida
  const organizadorIdParam = req.params.organizadorId || req.params.clave_organizacion;
  
  if (organizadorIdParam && organizadorIdParam !== req.usuario.clave_organizacion) {
    res.status(403).json({ 
      success: false,
      error: 'Acceso denegado. No perteneces a esta organización' 
    });
    return;
  }

  next();
};

/**
 * Middleware para verificar si el usuario es dueño de su cuenta o si es organizador
 */
export const requirePropiaCuentaOAdmin = (req: Request, res: Response, next: NextFunction) => {
  // 1. Asegurarnos que ya pasó por verificarTokenMiddleware
  if (!req.usuario) {
    return res.status(401).json({ success: false, error: 'No autenticado' });
  }

  const idDelToken = req.usuario.usuarioId;
  const rolDelUsuario = req.usuario.tipo;
  const idAfectado = req.params.id; // El ID que viene en la URL (/desactivar/:id)


  // A) Si es Organizador (o Admin), puede borrar a quien sea.
  if (rolDelUsuario === 'organizador') {
    return next();
  }

  // B) Si no es jefe, verificamos si es SU propia cuenta.
  if (idDelToken === idAfectado) {
    return next();
  }

  // 3. Si no cumple ninguna, bloqueamos
  return res.status(403).json({ 
    success: false, 
    error: 'No tienes permiso para modificar esta cuenta.' 
  });
};
/**
 * Middleware para verificar permisos de administrador/organizador
 */
export const requireOrganizador = [
  verificarTokenMiddleware,
  requireTipoUsuario(['organizador'])
];

/**
 * Middleware para verificar permisos de participantes
 */
export const requireParticipante = [
  verificarTokenMiddleware,
  requireTipoUsuario(['participante'])
];

/**
 * Middleware para verificar permisos de entrenadores
 */
export const requireEntrenador = [
  verificarTokenMiddleware,
  requireTipoUsuario(['entrenador'])
];

/**
 * Middleware para verificar permisos de árbitros
 */
export const requireArbitro = [
  verificarTokenMiddleware,
  requireTipoUsuario(['arbitro'])
];

/**
 * Middleware para múltiples tipos de usuario
 */
export const requireCualquieraDe = (tipos: string[]) => [
  verificarTokenMiddleware,
  requireTipoUsuario(tipos)
];
/**
 * Middleware para verificar permisos de organizador/entrenador (equipos)
 */