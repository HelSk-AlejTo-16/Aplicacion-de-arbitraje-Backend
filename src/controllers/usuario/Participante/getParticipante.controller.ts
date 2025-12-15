// controllers/usuario/participante/getParticipante.controller.ts
import { Request, Response } from 'express';
import Usuario from '../../../models/BD/Usuario.model';

/**
 * GET /api/participantes/:id
 * Obtener un participante por ID
 */
export const obtenerParticipantePorId = async (
  req: Request<{ id: string }>,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const participante = await Usuario.findOne({
      id_usuario: id,
      tipo: 'participante'
    }).select('-datos_personales.contraseña');

    if (!participante) {
      res.status(404).json({
        success: false,
        message: 'Participante no encontrado'
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: participante
    });
  } catch (error: any) {
    console.error('Error al obtener participante:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * GET /api/participantes
 * Listar todos los participantes con filtros opcionales
 */
export const listarParticipantes = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const filtros: any = { tipo: 'participante' };

    // Filtros opcionales
    if (req.query.clave_organizacion) {
      filtros.clave_organizacion = req.query.clave_organizacion;
    }

    if (req.query.categoria) {
      filtros['categoria.id_categoria'] = req.query.categoria;
    }

    if (req.query.estado) {
      filtros.estado = req.query.estado;
    }

    const participantes = await Usuario.find(filtros)
      .select('-datos_personales.contraseña')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message:"Participantes",
      total: participantes.length,
      data: participantes
    });
  } catch (error: any) {
    console.error('Error al listar participantes:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
export const listarPorCategoria = async (
  req: Request<{ id_categoria: string }>,
  res: Response
): Promise<void> => {
  try {
    const { id_categoria } = req.params;

    const participantes = await Usuario.find({
      tipo: 'participante',
      'categoria.id_categoria': id_categoria
    })
      .select('-datos_personales.contraseña')
      .populate('categoria.id_categoria', 'nombre_categoria codigo_categoria')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      categoria: id_categoria,
      total: participantes.length,
      data: participantes
    });
  } catch (error: any) {
    console.error('Error al listar por categoría:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

