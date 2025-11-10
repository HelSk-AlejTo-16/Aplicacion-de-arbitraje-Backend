// // services/getOrganizador/getOrganizador.service.ts
// import Organizador from '../../../models/BD/old_bd/Organizador';

// class GetOrganizadorService {
//   async obtenerTodos(
//     pagina: number = 1,
//     limite: number = 10,
//     estado?: 'activo' | 'inactivo' | 'suspendido',
//     busqueda?: string
//   ): Promise<{
//     organizadores: any[];
//     total: number;
//     pagina: number;
//     totalPaginas: number;
//   }> {
//     const filtros: any = {};

//     if (estado) {
//       filtros.estado = estado;
//     }

//     if (busqueda) {
//       filtros.$or = [
//         { 'datos_personales.nombre': { $regex: busqueda, $options: 'i' } },
//         { 'datos_personales.apellido_p': { $regex: busqueda, $options: 'i' } },
//         { 'datos_personales.apellido_m': { $regex: busqueda, $options: 'i' } },
//         { 'datos_personales.correo': { $regex: busqueda, $options: 'i' } },
//         { 'datos_organizacion.nombre_organizacion': { $regex: busqueda, $options: 'i' } },
//         { clave_organizacion: { $regex: busqueda, $options: 'i' } }
//       ];
//     }

//     const skip = (pagina - 1) * limite;

//     const [organizadores, total] = await Promise.all([
//       Organizador.find(filtros)
//         .select('-datos_personales.contraseña')
//         .sort({ fecha_actualizacion: -1 })
//         .skip(skip)
//         .limit(limite)
//         .lean(),
//       Organizador.countDocuments(filtros)
//     ]);

//     const totalPaginas = Math.max(1, Math.ceil(total / limite));

//     return {
//       organizadores,
//       total,
//       pagina,
//       totalPaginas
//     };
//   }

//   async obtenerPorId(id: string): Promise<any> {
//     const organizador = await Organizador.findById(id)
//       .select('-datos_personales.contraseña')
//       .lean();

//     if (!organizador) {
//       throw new Error('Organizador no encontrado');
//     }

//     return organizador;
//   }

//   async obtenerPorClaveOrganizacion(clave: string): Promise<any> {
//     const organizador = await Organizador.findOne({ 
//       clave_organizacion: clave.toUpperCase() 
//     })
//       .select('-datos_personales.contraseña')
//       .lean();

//     if (!organizador) {
//       throw new Error('Organizador no encontrado con esa clave de organización');
//     }

//     return organizador;
//   }


//     async obtenerPorNombreOrganizacionExacto(nombreOrganizacion: string): Promise<any> {
//     const organizador = await Organizador.findOne({
//       'datos_organizacion.nombre_organizacion': nombreOrganizacion
//     })
//       .select('-datos_personales.contraseña')
//       .lean();

//     if (!organizador) {
//       throw new Error('Organización no encontrada con ese nombre');
//     }

//     return organizador;
//   }

//   async obtenerEstadisticas(): Promise<{
//     total: number;
//     activos: number;
//     inactivos: number;
//     suspendidos: number;
//     registrosHoy: number;
//     registrosSemana: number;
//     registrosMes: number;
//   }> {
//     const hoy = new Date();
//     hoy.setHours(0, 0, 0, 0);

//     const inicioSemana = new Date(hoy);
//     inicioSemana.setDate(hoy.getDate() - 7);

//     const inicioMes = new Date(hoy);
//     inicioMes.setMonth(hoy.getMonth() - 1);

//     const [
//       total,
//       activos,
//       inactivos,
//       suspendidos,
//       registrosHoy,
//       registrosSemana,
//       registrosMes
//     ] = await Promise.all([
//       Organizador.countDocuments(),
//       Organizador.countDocuments({ estado: 'activo' }),
//       Organizador.countDocuments({ estado: 'inactivo' }),
//       Organizador.countDocuments({ estado: 'suspendido' }),
//       Organizador.countDocuments({
//         'datos_organizacion.fecha_creacion_cuenta': { $gte: hoy }
//       }),
//       Organizador.countDocuments({
//         'datos_organizacion.fecha_creacion_cuenta': { $gte: inicioSemana }
//       }),
//       Organizador.countDocuments({
//         'datos_organizacion.fecha_creacion_cuenta': { $gte: inicioMes }
//       })
//     ]);

//     return {
//       total,
//       activos,
//       inactivos,
//       suspendidos,
//       registrosHoy,
//       registrosSemana,
//       registrosMes
//     };
//   }

//    async obtenerPorCorreo(correo: string): Promise<any> {
//     const organizador = await Organizador.findOne({
//       'datos_personales.correo': correo.toLowerCase()
//     })
//       .select('-datos_personales.contraseña')
//       .lean();

//     if (!organizador) {
//       throw new Error('Organizador no encontrado con ese correo');
//     }

//     return organizador;
//   }


//   async obtenerPorCURP(curp: string): Promise<any> {
//     const organizador = await Organizador.findOne({
//       'datos_personales.curp': curp.toUpperCase()
//     })
//       .select('-datos_personales.contraseña')
//       .lean();

//     if (!organizador) {
//       throw new Error('Organizador no encontrado con ese CURP');
//     }

//     return organizador;

//   }
   
// }

// export default new GetOrganizadorService();