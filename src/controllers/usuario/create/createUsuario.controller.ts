// controllers/usuarioController.ts
import { Request, Response } from "express";
import UsuarioService from "../../../services/usuario/create/createUsuario.service";

export const registrarUsuario = async (req: Request, res: Response): Promise<void> => {
  try {
    const { tipo } = req.params;
   const datos = req.body.dat0os ? req.body.datos : req.body;

    // Validar tipo de usuario
    const tiposValidos = ['organizador', 'participante', 'entrenador', 'arbitro', 'observador'];
    if (!tiposValidos.includes(tipo)) {
      res.status(400).json({
        success: false,
        message: 'Tipo de usuario no válido'
      });
      return;
    }

    // Crear usuario usando el servicio unificado
    const nuevoUsuario = await UsuarioService.crearUsuario({
      tipo: tipo as any,
      datos
    });

    // Obtener usuario sin contraseña para la respuesta
    const usuarioRespuesta = UsuarioService.obtenerUsuarioSinContraseña(nuevoUsuario);

    res.status(201).json({
      success: true,
      message: `${tipo.charAt(0).toUpperCase() + tipo.slice(1)} registrado exitosamente`,
      data: usuarioRespuesta
    });

  } catch (error: any) {
    console.error(`Error al registrar usuario:`, error);

    // Manejo de errores común
    if (error.name === 'ValidationError') {
      const errores = Object.values(error.errors).map((e: any) => e.message);
      res.status(401).json({
        success: false,
        message: 'Error de validación',
        errores
      });
      return;
    }

    if (error.code === 11000) {
      const campo = Object.keys(error.keyPattern)[0];
      res.status(409).json({
        success: false,
        message: `Ya existe un registro con ese ${campo}`
      });
      return;
    }

    if (error.message.includes('Ya existe') || error.message.includes('requerido')) {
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

// Controladores específicos para mejor semántica
export const registrarOrganizador = async (req: Request, res: Response): Promise<void> => {
  req.params.tipo = 'organizador';
  await registrarUsuario(req, res);
};

export const registrarObservador = async (req: Request, res: Response): Promise<void> => {
  req.params.tipo = 'observador';
  await registrarUsuario(req, res);
};

export const registrarParticipante = async (req: Request, res: Response): Promise<void> => {
  req.params.tipo = 'participante';
  await registrarUsuario(req, res);
};

export const registrarEntrenador = async (req: Request, res: Response): Promise<void> => {
  req.params.tipo = 'entrenador';
  await registrarUsuario(req, res);
};

export const registrarArbitro = async (req: Request, res: Response): Promise<void> => {
  req.params.tipo = 'arbitro';
  await registrarUsuario(req, res);
};