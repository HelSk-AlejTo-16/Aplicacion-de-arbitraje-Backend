import { Request, Response } from 'express';
 import {GetArbitroService}  from '../../../services/usuario/arbitro/ObtenerArbitro.service';
 
 
 /**
//  * Obtiene un organizador por ID
//  */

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


   export const obtenerPorClaveOrganizacion = async (
   req: Request<{ clave_organizacion: string }>,
   res: Response
): Promise<void> => {
   try {
        const { clave_organizacion: clave } = req.params;

    // Validar formato básico de clave (ORG-XXX###-XXX##)
    const claveRegex = /^ARB-[A-Z]{3}\d{3}-[A-Z]{3}\d{2}$/i;
    if (!claveRegex.test(clave)) {
      res.status(400).json({
        success: false,
         message: 'Formato de clave de organización inválido',
        ejemplo: 'ARB-JUA001-PEG90'
      
       });
      return;
     }

    const arbitro = await GetArbitroService.obtenerPorClaveOrganizacion(clave);

     res.status(200).json({
       success: true,
       message: 'Arbitro obtenido exitosamente',
       data: arbitro
    });

   } catch (error: any) {
     console.error('Error al obtener organizador por clave:', error);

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