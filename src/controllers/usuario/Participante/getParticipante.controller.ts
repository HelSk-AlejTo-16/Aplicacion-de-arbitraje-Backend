import { Request, Response } from 'express';
import { GetParticipanteService } from '../../../services/usuario/participante/get/obtenerParticipante.Service';

/**
 * Paginado Principal
 */
export const obtenerPorClaveOrganizacionPaginado = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Nota: Participante requiere clave para listar, a diferencia de Organizador global
    const clave = req.query.clave_organizacion as string; 

    if (!clave) {
        res.status(400).json({ success: false, message: 'Falta clave_organizacion en query params' });
        return;
    }

    // 1. Paginación y Ordenamiento
    const pagina = parseInt(req.query.pagina as string) || 1;
    const limite = parseInt(req.query.limite as string) || 20;
    const ordenarPor = req.query.ordenarPor as string || 'nombre';
    const orden = (req.query.orden as string) || 'asc';
    
    // 2. Filtros
    const filtros: any = {};
    
    if (req.query.estado) {
      filtros.estado = req.query.estado;
    }
    
    if (req.query.categoria) {
      filtros.categoria = req.query.categoria;
    }

    if (req.query.search) {
      filtros.search = req.query.search as string;
    }

    // 3. Llamada al Servicio
    const resultado = await GetParticipanteService.obtenerPorClaveOrganizacionPaginado(
      clave,
      filtros,
      {
        pagina,
        limite,
        ordenarPor,
        orden: orden as 'asc' | 'desc'
      }
    );

    // 4. Headers y Respuesta
    res.setHeader('X-Total-Count', resultado.paginacion.total_items.toString());
    res.setHeader('X-Total-Pages', resultado.paginacion.total_paginas.toString());
    // Cache de 1 minuto para listas grandes
    res.setHeader('Cache-Control', 'public, max-age=60'); 

    res.status(200).json({
      success: true,
      message: 'Participantes obtenidos exitosamente',
      data: resultado.data,
      pagination: resultado.paginacion
    });

  } catch (error: any) {
    console.error('Error al obtener participantes paginados:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Obtener Todos (Lista Ligera/Minimal)
 * Equivalente a: obtenerTodosLosOrganizadores
 */
export const obtenerTodosLosParticipantes = async (
    req: Request,   
    res: Response
    ): Promise<void> => {
    try {
        const clave = req.query.clave_organizacion as string;
        
        if (!clave) {
             res.status(400).json({ success: false, message: 'La clave_organizacion es requerida' });
             return;
        }

        const participantes = await GetParticipanteService.obtenerMinimalPorClaveOrganizacion(clave);

        res.status(200).json({ 
            success: true, 
            message: 'Lista de participantes obtenida exitosamente', 
            data: participantes 
        });
    }
    catch (error: any) {
        console.error('Error al obtener todos los participantes:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    } 
};
        
/**
 * Obtener por ID
 */
export const obtenerPorId = async (
   req: Request<{ id: string }>,
   res: Response
): Promise<void> => {
   try {
     const { id } = req.params;

     const participante = await GetParticipanteService.obtenerPorId(id);

     res.status(200).json({
       success: true,
       message: 'Participante obtenido exitosamente',
       data: participante
     });

   } catch (error: any) {
     console.error('Error al obtener participante:', error);

   if (error.message.includes('no encontrado')) {
       res.status(404).json({
        success: false,
         message: error.message
       });
       return;
     }
     // Error de ObjectId inválido de Mongo
     if (error.name === 'CastError') {
       res.status(400).json({
         success: false,
        message: 'ID de participante inválido'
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
 * Obtener por Correo
 */
export const obtenerPorCorreo = async (
 req: Request<{ correo: string }>,
 res: Response
 ): Promise<void> => {
 try {
   const { correo } = req.params;

   // Validar formato de correo
   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(correo)) {
     res.status(400).json({
      success: false,
       message: 'Formato de correo inválido'
     });
      return;
   }

    const participante = await GetParticipanteService.obtenerPorCorreo(correo);

   res.status(200).json({
     success: true,
     message: 'Participante obtenido exitosamente',
     data: participante
    });

 } catch (error: any) {
    console.error('Error al obtener participante por correo:', error);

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
 * Obtener por CURP
 */
export const obtenerPorCURP = async (
 req: Request<{ curp: string }>,
  res: Response
): Promise<void> => {
 try {
    const { curp } = req.params;

   // Validar formato de CURP (Regex oficial México)
    const curpRegex = /^[A-Z]{4}\d{6}[HM][A-Z]{5}[0-9A-Z]\d$/;
   if (!curpRegex.test(curp.toUpperCase())) {
     res.status(400).json({
       success: false,
       message: 'Formato de CURP inválido'
      });
      return;
   }

   const participante = await GetParticipanteService.obtenerPorCURP(curp);

   res.status(200).json({
     success: true,
      message: 'Participante obtenido exitosamente',
     data: participante
   });

  } catch (error: any) {
   console.error('Error al obtener participante por CURP:', error);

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