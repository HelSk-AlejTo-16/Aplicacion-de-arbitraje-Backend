import { Request, Response } from 'express';
import EliminarEquipoService from '../../../services/equipo/delete/deleteEquipo.service';

/**
 * Desactiva un equipo (soft delete)
 */
export const desactivarEquipo = async (
  req: Request<{ identificador: string }>,
  res: Response
): Promise<void> => {
  try {
    const { identificador } = req.params;

    const equipo = await EliminarEquipoService.desactivarEquipo(identificador);

    res.status(200).json({
      success: true,
      message: 'Equipo desactivado exitosamente. Será eliminado permanentemente en 30 días.',
      data: {
        clave_organizacion: equipo?.clave_organizacion,
        nombre_equipo: equipo?.nombre_equipo,
        estado: equipo?.estado
      }
    });
  } catch (error: any) {
    console.error('Error al desactivar equipo:', error);

    if (error.message.includes('no encontrado')) {
      res.status(404).json({
        success: false,
        message: error.message
      });
      return;
    }

    if (error.message.includes('ya está desactivado')) {
      res.status(400).json({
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
 * Reactiva un equipo desactivado
 */
export const reactivarEquipo = async (
  req: Request<{ identificador: string }>,
  res: Response
): Promise<void> => {
  try {
    const { identificador } = req.params;

    const equipo = await EliminarEquipoService.reactivarEquipo(identificador);

    res.status(200).json({
      success: true,
      message: 'Equipo reactivado exitosamente',
      data: {
        clave_organizacion: equipo?.clave_organizacion,
        nombre_equipo: equipo?.nombre_equipo,
        estado: equipo?.estado
      }
    });
  } catch (error: any) {
    console.error('Error al reactivar equipo:', error);

    if (error.message.includes('no encontrado')) {
      res.status(404).json({
        success: false,
        message: error.message
      });
      return;
    }

    if (error.message.includes('ya está activo') || error.message.includes('30 días')) {
      res.status(400).json({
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
 * Elimina permanentemente un equipo
 */
export const eliminarPermanentemente = async (
  req: Request<{ identificador: string }>,
  res: Response
): Promise<void> => {
  try {
    const { identificador } = req.params;

    const resultado = await EliminarEquipoService.eliminarPermanentemente(identificador);

    res.status(200).json({
      success: true,
      message: resultado.message,
      data: {
        nombre_equipo: resultado.nombre_equipo,
        clave_organizacion: resultado.clave_organizacion
      }
    });
  } catch (error: any) {
    console.error('Error al eliminar equipo permanentemente:', error);

    if (error.message.includes('no encontrado')) {
      res.status(404).json({
        success: false,
        message: error.message
      });
      return;
    }

    if (error.message.includes('Solo se pueden') || 
        error.message.includes('Faltan') ||
        error.message.includes('no tiene fecha')) {
      res.status(400).json({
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
 * Obtiene el estado de eliminación de un equipo
 */
export const obtenerEstadoEliminacion = async (
  req: Request<{ identificador: string }>,
  res: Response
): Promise<void> => {
  try {
    const { identificador } = req.params;

    const estado = await EliminarEquipoService.obtenerEstadoEliminacion(identificador);

    res.status(200).json({
      success: true,
      message: 'Estado de eliminación obtenido exitosamente',
      data: estado
    });
  } catch (error: any) {
    console.error('Error al obtener estado de eliminación:', error);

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
 * Obtiene equipos próximos a eliminarse
 */
export const obtenerEquiposProximosAEliminar = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const equipos = await EliminarEquipoService.obtenerEquiposProximosAEliminar();

    res.status(200).json({
      success: true,
      message: 'Equipos próximos a eliminar obtenidos exitosamente',
      data: equipos
    });
  } catch (error: any) {
    console.error('Error al obtener equipos próximos a eliminar:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Obtiene estadísticas de eliminación
 */
export const obtenerEstadisticasEliminacion = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const estadisticas = await EliminarEquipoService.obtenerEstadisticasEliminacion();

    res.status(200).json({
      success: true,
      message: 'Estadísticas de eliminación obtenidas exitosamente',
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

/**
 * Ejecuta la eliminación de equipos vencidos (para cron job)
 */
export const eliminarEquiposVencidos = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const resultado = await EliminarEquipoService.eliminarEquiposVencidos();

    res.status(200).json({
      success: true,
      message: `Se eliminaron ${resultado.eliminados} equipos vencidos`,
      data: resultado
    });
  } catch (error: any) {
    console.error('Error al eliminar equipos vencidos:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};