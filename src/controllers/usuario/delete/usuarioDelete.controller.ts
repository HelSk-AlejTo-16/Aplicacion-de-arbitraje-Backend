import { Request, Response } from "express";
import eliminarUsuarioService from "../../../services/usuario/delete/eliminarUsuario.service";

/**
 * Desactiva una cuenta (soft delete)
 */
export const desactivarCuenta = async (
  req: Request<{ id: string }>,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    console.log('====================================');
    console.log('CONTROLADOR: Ha entrado a desactivarCuenta');
    console.log('CONTROLADOR: El ID extraído es:', id);
    console.log('====================================');

    const usuario = await eliminarUsuarioService.desactivarCuenta(id);

    if (!usuario) {
      res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
      return;
    }

    const usuarioRespuesta = eliminarUsuarioService.obtenerUsuarioSinContraseña(usuario);

    res.status(200).json({
      success: true,
      message: 'Cuenta desactivada. Se eliminará permanentemente en 30 días',
      data: usuarioRespuesta,
      info: {
        fecha_eliminacion: usuario.fecha_eliminacion,
        dias_para_eliminar: 30,
        tipo_usuario: usuario.tipo
      }
    });

  } catch (error: any) {
    console.error('Error al desactivar cuenta:', error);

    if (error.message.includes('no encontrado') || 
        error.message.includes('ya está desactivada')) {
      const status = error.message.includes('no encontrado') ? 404 : 400;
      res.status(status).json({
        success: false,
        message: error.message
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Reactiva una cuenta desactivada
 */
export const reactivarCuenta = async (
  req: Request<{ id: string }>,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const usuario = await eliminarUsuarioService.reactivarCuenta(id);

    if (!usuario) {
      res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
      return;
    }

    const usuarioRespuesta = eliminarUsuarioService.obtenerUsuarioSinContraseña(usuario);

    res.status(200).json({
      success: true,
      message: 'Cuenta reactivada exitosamente',
      data: usuarioRespuesta,
      info: {
        tipo_usuario: usuario.tipo
      }
    });

  } catch (error: any) {
    console.error('Error al reactivar cuenta:', error);

    if (error.message.includes('no encontrado') || 
        error.message.includes('ya está activa') ||
        error.message.includes('Han pasado')) {
      const status = error.message.includes('no encontrado') ? 404 : 400;
      res.status(status).json({
        success: false,
        message: error.message
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Elimina permanentemente una cuenta (admin)
 */
export const eliminarPermanentemente = async (
  req: Request<{ id: string }>,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const resultado = await eliminarUsuarioService.eliminarPermanentemente(id);

    res.status(200).json({
      success: true,
      message: resultado.message,
      info: {
        tipo_usuario_eliminado: resultado.tipo_usuario
      }
    });

  } catch (error: any) {
    console.error('Error al eliminar permanentemente:', error);

    if (error.message.includes('no encontrado') || 
        error.message.includes('Solo se pueden') ||
        error.message.includes('Faltan')) {
      const status = error.message.includes('no encontrado') ? 404 : 400;
      res.status(status).json({
        success: false,
        message: error.message
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Obtiene el estado de eliminación de una cuenta
 */
export const obtenerEstadoEliminacion = async (
  req: Request<{ id: string }>,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const estado = await eliminarUsuarioService.obtenerEstadoEliminacion(id);

    res.status(200).json({
      success: true,
      data: estado
    });

  } catch (error: any) {
    console.error('Error al obtener estado:', error);

    if (error.message.includes('no encontrado')) {
      res.status(404).json({
        success: false,
        message: error.message
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Obtiene estadísticas de cuentas desactivadas
 */
export const obtenerEstadisticasEliminacion = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const estadisticas = await eliminarUsuarioService.obtenerEstadisticasEliminacion();

    res.status(200).json({
      success: true,
      data: estadisticas
    });

  } catch (error: any) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};