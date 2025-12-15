// controllers/usuario/Arbitro/obtenerArbitro.controller.ts
import { Request, Response } from 'express';
import { GetArbitroService } from '../../../services/usuario/arbitro/obtenerArbitro.service';

export const obtenerPorClaveOrganizacionPaginado = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { clave_organizacion: clave } = req.params;
    
    // Obtener parámetros de la query
    const pagina = parseInt(req.query.pagina as string) || 1;
    const limite = parseInt(req.query.limite as string) || 20;
    const ordenarPor = req.query.ordenarPor as string || 'nombre';
    const orden = (req.query.orden as string) || 'asc';
    
    // Obtener filtros
    const filtros: any = {};
    
    if (req.query.estado) {
      filtros.estado = req.query.estado;
    }
    
    if (req.query.disponible !== undefined) {
      filtros.disponible = req.query.disponible === 'true';
    }
    
    if (req.query.valoracion_min !== undefined) {
      filtros.valoracion_min = parseFloat(req.query.valoracion_min as string);
    }
    
    if (req.query.valoracion_max !== undefined) {
      filtros.valoracion_max = parseFloat(req.query.valoracion_max as string);
    }
    
    if (req.query.experiencia_min !== undefined) {
      filtros.experiencia_min = parseInt(req.query.experiencia_min as string);
    }
    
    if (req.query.experiencia_max !== undefined) {
      filtros.experiencia_max = parseInt(req.query.experiencia_max as string);
    }
    
    if (req.query.search) {
      filtros.search = req.query.search as string;
    }

    // Validar clave
    const claveRegex = /^ORG-[A-Z]{3}\d{3}-[A-Z]{3}\d{2}$/i;
    if (!claveRegex.test(clave)) {
      res.status(400).json({
        success: false,
        message: 'Formato de clave de organización inválido',
        ejemplo: 'ARB-JUA001-PEG90'
      });
      return;
    }

    // Obtener datos paginados
    const resultado = await GetArbitroService.obtenerPorClaveOrganizacionPaginado(
      clave,
      filtros,
      {
        pagina,
        limite,
        ordenarPor,
        orden: orden as 'asc' | 'desc'
      }
    );

    // Agregar headers para cache
    res.setHeader('Cache-Control', 'public, max-age=300'); // 5 minutos cache
    res.setHeader('X-Total-Count', resultado.paginacion.total_arbitros.toString());
    res.setHeader('X-Total-Pages', resultado.paginacion.total_paginas.toString());

    res.status(200).json({
      success: true,
      message: 'Árbitros obtenidos exitosamente',
      data: resultado.arbitros,
      pagination: resultado.paginacion
    });

  } catch (error: any) {
    console.error('Error al obtener árbitros paginados:', error);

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

// Mantener otros métodos existentes...

export const obtenerTodosLosArbitros = async (
    req: Request,   
    res: Response
    ): Promise<void> => {
    try {
        const arbitros = await GetArbitroService.obtenerTodosLosArbitros();

        res.status(200).json({ 
            success: true,
            message: 'Árbitros obtenidos exitosamente',
            data: arbitros 
        });
    }
    catch (error: any) {
        console.error('Error al obtener árbitros:', error);

        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    } };
        
 export const obtenerPorId = async (
   req: Request<{ id: string }>,
   res: Response
): Promise<void> => {
   try {
     const { id } = req.params;

     const arbitro = await GetArbitroService.obtenerPorId(id);

     res.status(200).json({
       success: true,
       message: 'Árbitro obtenido exitosamente',
       data: arbitro
     });


   } catch (error: any) {
     console.error('Error al obtener organizador:', error);

   if (error.message.includes('no encontrado')) {
       res.status(404).json({
        success: false,
         message: error.message
       });
       return;
     }
     // Error de ObjectId inválido
     if (error.name === 'CastError') {
       res.status(400).json({
         success: false,
        message: 'ID inválido'
       });
      return;
     }

    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
     });
   } };


 export const obtenerPorCorreo = async (
  req: Request<{ correo: string }>,
 res: Response
 ): Promise<void> => {
  try {
    const { correo } = req.params;

//     // Validar formato de correo
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
     if (!emailRegex.test(correo)) {
      res.status(400).json({
       success: false,
        message: 'Formato de correo inválido'
     });
      return;
    }

     const arbitro = await GetArbitroService.obtenerPorCorreo(correo);

    res.status(200).json({
      success: true,
     message: 'Arbitro obtenido exitosamente',
      data: arbitro
     });

  } catch (error: any) {
     console.error('Error al obtener arbitro por correo:', error);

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
// /**
//  * Verifica si existe un CURP
//  */
 export const obtenerPorCURP = async (
  req: Request<{ curp: string }>,
   res: Response
 ): Promise<void> => {
  try {
     const { curp } = req.params;

    // Validar formato de CURP
     const curpRegex = /^[A-Z]{4}\d{6}[HM][A-Z]{5}[0-9A-Z]\d$/;
    if (!curpRegex.test(curp.toUpperCase())) {
      res.status(400).json({
        success: false,
        message: 'Formato de CURP inválido'
       });
       return;
    }

    const arbitro = await GetArbitroService.obtenerPorCURP(curp);

    res.status(200).json({
      success: true,
       message: 'Organizador obtenido exitosamente',
      data: arbitro
    });

   } catch (error: any) {
    console.error('Error al obtener organizador por CURP:', error);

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