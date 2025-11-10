// import { Request, Response } from "express";
// import eliminarOrganizadorService from "../../../services/eliminateOrganizador/eliminateOrganizador.service";

// /**
//  * Desactiva una cuenta (soft delete)
//  */
// export const desactivarCuenta = async (
//   req: Request<{ id: string }>,
//   res: Response
// ): Promise<void> => {
//   try {
//     const { id } = req.params; // ← EXTRAER ID AQUÍ
// // --- AÑADE ESTO ---
//     console.log('====================================');
//     console.log('CONTROLADOR: Ha entrado a desactivarCuenta');
//     console.log('CONTROLADOR: El ID extraído es:', id);
//     console.log('CONTROLADOR: El tipo de ID es:', typeof id);
//     console.log('====================================');
//     // --- FIN ---
//     const organizador = await eliminarOrganizadorService.desactivarCuenta(id);

//     if (!organizador) {
//       res.status(404).json({
//         success: false,
//         message: 'Organizador no encontrado'
//       });
//       return;
//     }

//     const organizadorRespuesta = eliminarOrganizadorService.obtenerOrganizadorSinContraseña(
//       organizador
//     );

//     res.status(200).json({
//       success: true,
//       message: 'Cuenta desactivada. Se eliminará permanentemente en 30 días',
//       data: organizadorRespuesta,
//       info: {
//         fecha_eliminacion: organizador.fecha_eliminacion,
//         dias_para_eliminar: 30
//       }
//     });

//   } catch (error: any) {
//     console.error('Error al desactivar cuenta:', error);

//     if (error.message.includes('no encontrado') || 
//         error.message.includes('ya está desactivada')) {
//       const status = error.message.includes('no encontrado') ? 404 : 400;
//       res.status(status).json({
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
//  * Reactiva una cuenta desactivada
//  */
// export const reactivarCuenta = async (
//   req: Request<{ id: string }>,
//   res: Response
// ): Promise<void> => {
//   try {
//     const { id } = req.params; // ← EXTRAER ID AQUÍ

//     const organizador = await eliminarOrganizadorService.reactivarCuenta(id);

//     if (!organizador) {
//       res.status(404).json({
//         success: false,
//         message: 'Organizador no encontrado'
//       });
//       return;
//     }

//     const organizadorRespuesta = eliminarOrganizadorService.obtenerOrganizadorSinContraseña(
//       organizador
//     );

//     res.status(200).json({
//       success: true,
//       message: 'Cuenta reactivada exitosamente',
//       data: organizadorRespuesta
//     });

//   } catch (error: any) {
//     console.error('Error al reactivar cuenta:', error);

//     if (error.message.includes('no encontrado') || 
//         error.message.includes('ya está activa') ||
//         error.message.includes('Han pasado')) {
//       const status = error.message.includes('no encontrado') ? 404 : 400;
//       res.status(status).json({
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
//  * Elimina permanentemente una cuenta (admin)
//  */
// export const eliminarPermanentemente = async (
//   req: Request<{ id: string }>,
//   res: Response
// ): Promise<void> => {
//   try {
//     const { id } = req.params; // ← EXTRAER ID AQUÍ

//     const resultado = await eliminarOrganizadorService.eliminarPermanentemente(id);

//     res.status(200).json({
//       success: true,
//       message: resultado.message
//     });

//   } catch (error: any) {
//     console.error('Error al eliminar permanentemente:', error);

//     if (error.message.includes('no encontrado') || 
//         error.message.includes('Solo se pueden') ||
//         error.message.includes('Faltan')) {
//       const status = error.message.includes('no encontrado') ? 404 : 400;
//       res.status(status).json({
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
//  * Obtiene el estado de eliminación de una cuenta
//  */
// export const obtenerEstadoEliminacion = async (
//   req: Request<{ id: string }>,
//   res: Response
// ): Promise<void> => {
//   try {
//     const { id } = req.params; // ← EXTRAER ID AQUÍ

//     const estado = await eliminarOrganizadorService.obtenerEstadoEliminacion(id);

//     res.status(200).json({
//       success: true,
//       data: estado
//     });

//   } catch (error: any) {
//     console.error('Error al obtener estado:', error);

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