// // controllers/getOrganizador/getOrganizador.controller.ts
// import { Request, Response } from "express";
// import getOrganizadorService from "../../services/getOrganizador/getOrganizador.service";

// /**
//  * Obtiene todos los organizadores con paginación y filtros
//  * Query params: ?pagina=1&limite=10&estado=activo&busqueda=juan
//  */
// export const obtenerTodos = async (
//   req: Request,
//   res: Response
// ): Promise<void> => {
//   try {
//     const pagina = parseInt(req.query.pagina as string) || 1;
//     const limite = parseInt(req.query.limite as string) || 10;
//     const estado = req.query.estado as 'activo' | 'inactivo' | 'suspendido' | undefined;
//     const busqueda = req.query.busqueda as string | undefined;

//     // Validar paginación
//     if (pagina < 1) {
//       res.status(400).json({
//         success: false,
//         message: 'El número de página debe ser mayor a 0'
//       });
//       return;
//     }

//     if (limite < 1 || limite > 100) {
//       res.status(400).json({
//         success: false,
//         message: 'El límite debe estar entre 1 y 100'
//       });
//       return;
//     }

//     // Validar estado si se proporciona
//     if (estado && !['activo', 'inactivo', 'suspendido'].includes(estado)) {
//       res.status(400).json({
//         success: false,
//         message: 'Estado inválido. Debe ser: activo, inactivo o suspendido'
//       });
//       return;
//     }

//     const resultado = await getOrganizadorService.obtenerTodos(
//       pagina,
//       limite,
//       estado,
//       busqueda
//     );

//     res.status(200).json({
//       success: true,
//       message: 'Organizadores obtenidos exitosamente',
//       data: resultado.organizadores,
//       paginacion: {
//         total: resultado.total,
//         pagina: resultado.pagina,
//         limite: limite,
//         totalPaginas: resultado.totalPaginas,
//         tienePaginaAnterior: resultado.pagina > 1,
//         tienePaginaSiguiente: resultado.pagina < resultado.totalPaginas
//       }
//     });

//   } catch (error: any) {
//     console.error('Error al obtener organizadores:', error);

//     res.status(500).json({
//       success: false,
//       message: 'Error interno del servidor',
//       error: process.env.NODE_ENV === 'development' ? error.message : undefined
//     });
//   }
// };

// /**
//  * Obtiene un organizador por ID
//  */
// export const obtenerPorId = async (
//   req: Request<{ id: string }>,
//   res: Response
// ): Promise<void> => {
//   try {
//     const { id } = req.params;

//     const organizador = await getOrganizadorService.obtenerPorId(id);

//     res.status(200).json({
//       success: true,
//       message: 'Organizador obtenido exitosamente',
//       data: organizador
//     });

//   } catch (error: any) {
//     console.error('Error al obtener organizador:', error);

//     if (error.message.includes('no encontrado')) {
//       res.status(404).json({
//         success: false,
//         message: error.message
//       });
//       return;
//     }

//     // Error de ObjectId inválido
//     if (error.name === 'CastError') {
//       res.status(400).json({
//         success: false,
//         message: 'ID inválido'
//       });
//       return;
//     }

//     res.status(500).json({
//       success: false,
//       message: 'Error interno del servidor',
//       error: process.env.NODE_ENV === 'development' ? error.message : undefined
//     });
//   }
// };

// /**
//  * Obtiene un organizador por clave_organizacion
//  */
// export const obtenerPorClaveOrganizacion = async (
//   req: Request<{ clave_organizacion: string }>,
//   res: Response
// ): Promise<void> => {
//   try {
//     const { clave_organizacion: clave } = req.params;

//     // Validar formato básico de clave (ORG-XXX###-XXX##)
//     const claveRegex = /^ORG-[A-Z]{3}\d{3}-[A-Z]{3}\d{2}$/i;
//     if (!claveRegex.test(clave)) {
//       res.status(400).json({
//         success: false,
//         message: 'Formato de clave de organización inválido',
//         ejemplo: 'ORG-JUA001-PEG90'
//       });
//       return;
//     }

//     const organizador = await getOrganizadorService.obtenerPorClaveOrganizacion(clave);

//     res.status(200).json({
//       success: true,
//       message: 'Organizador obtenido exitosamente',
//       data: organizador
//     });

//   } catch (error: any) {
//     console.error('Error al obtener organizador por clave:', error);

//     if (error.message.includes('no encontrado')) {
//       res.status(404).json({
//         success: false,
//         message: error.message
//       });
//       return;
//     }

//     res.status(500).json({
//       success: false,
//       message: 'Error interno del servidor',
//       error: process.env.NODE_ENV === 'development' ? error.message : undefined
//     });
//   }
// };

// /**
//  * Obtiene un organizador por ID o clave_organizacion (flexible)
//  */
// export const obtenerPorIdOClave = async (
//   req: Request<{ identificador: string }>,
//   res: Response
// ): Promise<void> => {
//   try {
//     const { identificador } = req.params;

//     const organizador = await getOrganizadorService.obtenerPorClaveOrganizacion(identificador);

//     res.status(200).json({
//       success: true,
//       message: 'Organizador obtenido exitosamente',
//       data: organizador
//     });

//   } catch (error: any) {
//     console.error('Error al obtener organizador:', error);

//     if (error.message.includes('no encontrado')) {
//       res.status(404).json({
//         success: false,
//         message: error.message
//       });
//       return;
//     }

//     res.status(500).json({
//       success: false,
//       message: 'Error interno del servidor',
//       error: process.env.NODE_ENV === 'development' ? error.message : undefined
//     });
//   }
// };

// /**
//  * Obtiene organizadores por nombre de organización
//  */
// export const obtenerPorNombreOrganizacionExacto = async (
//   req: Request<{ 
// nombre_organizacion
// : string }>,
//   res: Response
// ): Promise<void> => {
//   try {
//     const { nombre_organizacion} = req.params;

//     if (!nombre_organizacion || nombre_organizacion.trim() === '') {
//       res.status(400).json({
//         success: false,
//         message: 'El nombre de la organización es requerido'
//       });
//       return;
//     }

//     const organizador = await getOrganizadorService.obtenerPorNombreOrganizacionExacto(nombre_organizacion);

//     res.status(200).json({
//       success: true,
//       message: 'Organizador obtenido exitosamente',
//       data: organizador
//     });

//   } catch (error: any) {
//     console.error('Error al obtener organizador por nombre de organización:', error);

//     if (error.message.includes('no encontrada') || error.message.includes('no encontrado')) {
//       res.status(404).json({
//         success: false,
//         message: error.message
//       });
//       return;
//     }

//     res.status(500).json({
//       success: false,
//       message: 'Error interno del servidor',
//       error: process.env.NODE_ENV === 'development' ? error.message : undefined
//     });
//   }
// };
// /**
//  * Obtiene estadísticas generales
//  */
// export const obtenerEstadisticas = async (
//   req: Request,
//   res: Response
// ): Promise<void> => {
//   try {
//     const estadisticas = await getOrganizadorService.obtenerEstadisticas();

//     res.status(200).json({
//       success: true,
//       message: 'Estadísticas obtenidas exitosamente',
//       data: estadisticas
//     });

//   } catch (error: any) {
//     console.error('Error al obtener estadísticas:', error);

//     res.status(500).json({
//       success: false,
//       message: 'Error interno del servidor',
//       error: process.env.NODE_ENV === 'development' ? error.message : undefined
//     });
//   }
// };

// /**
//  * Verifica si existe un correo
//  */
// export const obtenerPorCorreo = async (
//   req: Request<{ correo: string }>,
//   res: Response
// ): Promise<void> => {
//   try {
//     const { correo } = req.params;

//     // Validar formato de correo
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     if (!emailRegex.test(correo)) {
//       res.status(400).json({
//         success: false,
//         message: 'Formato de correo inválido'
//       });
//       return;
//     }

//     const organizador = await getOrganizadorService.obtenerPorCorreo(correo);

//     res.status(200).json({
//       success: true,
//       message: 'Organizador obtenido exitosamente',
//       data: organizador
//     });

//   } catch (error: any) {
//     console.error('Error al obtener organizador por correo:', error);

//     if (error.message.includes('no encontrado')) {
//       res.status(404).json({
//         success: false,
//         message: error.message
//       });
//       return;
//     }

//     res.status(500).json({
//       success: false,
//       message: 'Error interno del servidor',
//       error: process.env.NODE_ENV === 'development' ? error.message : undefined
//     });
//   }
// };

// /**
//  * Verifica si existe un CURP
//  */
// export const obtenerPorCURP = async (
//   req: Request<{ curp: string }>,
//   res: Response
// ): Promise<void> => {
//   try {
//     const { curp } = req.params;

//     // Validar formato de CURP
//     const curpRegex = /^[A-Z]{4}\d{6}[HM][A-Z]{5}[0-9A-Z]\d$/;
//     if (!curpRegex.test(curp.toUpperCase())) {
//       res.status(400).json({
//         success: false,
//         message: 'Formato de CURP inválido'
//       });
//       return;
//     }

//     const organizador = await getOrganizadorService.obtenerPorCURP(curp);

//     res.status(200).json({
//       success: true,
//       message: 'Organizador obtenido exitosamente',
//       data: organizador
//     });

//   } catch (error: any) {
//     console.error('Error al obtener organizador por CURP:', error);

//     if (error.message.includes('no encontrado')) {
//       res.status(404).json({
//         success: false,
//         message: error.message
//       });
//       return;
//     }

//     res.status(500).json({
//       success: false,
//       message: 'Error interno del servidor',
//       error: process.env.NODE_ENV === 'development' ? error.message : undefined
//     });
//   }
// };
