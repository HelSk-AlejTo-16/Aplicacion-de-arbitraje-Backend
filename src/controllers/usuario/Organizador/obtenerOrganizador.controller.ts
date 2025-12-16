import { Request, Response } from 'express';
import { GetOrganizadorService } from '../../../services/usuario/organizador/obtenerOrganizador.service';




export const obtenerPorClaveOrganizacionPaginado = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { clave_organizacion: clave } = req.params;
    
    // 1. Paginación y Ordenamiento
    const pagina = parseInt(req.query.pagina as string) || 1;
    const limite = parseInt(req.query.limite as string) || 20;
    const ordenarPor = req.query.ordenarPor as string || 'nombre';
    const orden = (req.query.orden as string) || 'asc';
    
    // 2. Filtros (Limpios para Organizador)
    const filtros: any = {};
    
    if (req.query.estado) {
      filtros.estado = req.query.estado;
    }
    
    // Filtro para buscar por texto (Nombre, RFC, Org, etc.)
    if (req.query.search) {
      filtros.search = req.query.search as string;
    }

    // Filtro por Giro (Opcional, si lo tienes en el frontend)
    if (req.query.giro) {
      filtros.giro = req.query.giro as string;
    }

    // 3. Validación de Clave (Regex)
    const claveRegex = /^ORG-[A-Z]{3}\d{3}-[A-Z]{3}\d{2}$/i;
    // Nota: Si la clave del organizador tiene otro formato, ajusta este Regex
    if (!claveRegex.test(clave)) {
      res.status(400).json({
        success: false,
        message: 'Formato de clave de organización inválido',
        ejemplo: 'ORG-ABC123-XYZ99' 
      });
      return;
    }

    // 4. Llamada al Servicio
    const resultado = await GetOrganizadorService.obtenerPorClaveOrganizacionPaginado(
      clave,
      filtros,
      {
        pagina,
        limite,
        ordenarPor,
        orden: orden as 'asc' | 'desc'
      }
    );

    // 5. Headers y Respuesta
    res.setHeader('X-Total-Count', resultado.paginacion.total_items.toString());
    res.setHeader('X-Total-Pages', resultado.paginacion.total_paginas.toString());

    res.status(200).json({
      success: true,
      message: 'Organizadores obtenidos exitosamente',
      data: resultado.data, // Usamos nombres genéricos o 'organizadores'
      pagination: resultado.paginacion
    });

  } catch (error: any) {
    console.error('Error al obtener organizadores paginados:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
export const obtenerTodosLosOrganizadores = async (
    req: Request,   
    res: Response
    ): Promise<void> => {
    try {
        const organizadores = await GetOrganizadorService.obtenerTodosLosOrganizadores();

        res.status(200).json({ 
            success: true,
            message: 'organizadores obtenidos exitosamente',
            data: organizadores 
        });
    }
    catch (error: any) {
        console.error('Error al obtener organizadores:', error);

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

     const organizadores = await GetOrganizadorService.obtenerPorId(id);

     res.status(200).json({
       success: true,
       message: 'organizadores obtenido exitosamente',
       data: organizadores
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

     const organizadores = await GetOrganizadorService.obtenerPorCorreo(correo);

    res.status(200).json({
      success: true,
     message: 'organizadores obtenido exitosamente',
      data: organizadores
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

    const organizador = await GetOrganizadorService.obtenerPorCURP(curp);

    res.status(200).json({
      success: true,
       message: 'Organizador obtenido exitosamente',
      data: organizador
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