import { Request, Response } from 'express';
import loginService from '../../services/loginService/login_user.service';

export const loginController = async (req: Request, res: Response): Promise<void> => {
  try {
    const { correo, contraseña } = req.body;

    const resultado = await loginService.loginUsuario({
      correo,
      contraseña
    });

    console.log(`Login exitoso para: ${correo} (tipo: ${resultado.usuario.tipo})`);

    // Configurar cookies seguras (opcional)
    res.cookie('refresh_token', resultado.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 días
    });

    res.status(200).json({
      message: resultado.message,
      success: true,
      usuario: resultado.usuario,
      access_token: resultado.access_token,
      refresh_token: resultado.refresh_token,
      expires_in: 900 // 15 minutos en segundos
    });
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Error en login para ${req.body.correo}:`, error.message);
      res.status(401).json({
        success: false,
        error: error.message
      });
    } else {
      console.error('Error interno en login:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor'
      });
    }
  }
};

/**
 * Controlador para refresh token
 */
export const refreshTokenController = async (req: Request, res: Response): Promise<void> => {
  try {
    // El refresh token puede venir en el body, header o cookies
    const refreshToken = req.body.refresh_token ||
      req.headers['x-refresh-token'] ||
      req.cookies.refresh_token;

      console.log(refreshToken);

    if (!refreshToken) {
      res.status(400).json({
        success: false,
        error: 'Refresh token no proporcionado'
      });
      return;
    }

    const tokens = await loginService.refreshAccessToken(refreshToken);

    res.status(200).json({
      success: true,
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expires_in: 900
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(401).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor'
      });
    }
  }
};

/**
 * Controlador para logout
 */
export const logoutController = async (req: Request, res: Response): Promise<void> => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (token) {
      try {
        const payload = loginService.verificarAccessToken(token);
        loginService.revocarRefreshToken(payload.usuarioId);
      } catch (error) {
        // Si el token ya expiró, no hay problema
      }
    }

    // Limpiar cookies
    res.clearCookie('refresh_token');

    res.status(200).json({
      success: true,
      message: 'Logout exitoso'
    });
  } catch (error) {
    console.error('Error en logout:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor'
    });
  }
};

/**
 * Controlador para verificar token
 */
export const verificarTokenController = async (req: Request, res: Response): Promise<void> => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      res.status(401).json({
        success: false,
        error: 'Token no proporcionado'
      });
      return;
    }

    const payload = loginService.verificarAccessToken(token);

    // Obtener información actualizada del usuario
    const usuario = await loginService.obtenerUsuarioPorId(payload.usuarioId);

    if (!usuario) {
      res.status(404).json({
        success: false,
        error: 'Usuario no encontrado'
      });
      return;
    }

    res.status(200).json({
      success: true,
      usuario: {
        id: usuario._id,
        tipo: usuario.tipo,
        correo: usuario.datos_personales.correo,
        nombre: usuario.datos_personales.nombre,
        apellido_p: usuario.datos_personales.apellido_p,
        apellido_m: usuario.datos_personales.apellido_m,
        estado: usuario.estado
      },
      payload
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(401).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor'
      });
    }
  }
};