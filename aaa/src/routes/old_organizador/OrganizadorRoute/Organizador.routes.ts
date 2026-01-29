// import { Router } from "express";
// import { registrarOrganizador } from "../../controllers/registerOrganizador/registerOrganizadorController";
// import { actualizarOrganizador } from "../../controllers/putOrganizador/putOrganizador.controller";
// import { desactivarCuenta,reactivarCuenta,eliminarPermanentemente,obtenerEstadoEliminacion } from "../../../controllers/old_organizador/eliminateOrganizador/eliminateOrganizador.controller";
// import{ obtenerTodos,
//   obtenerPorId,
//   obtenerPorClaveOrganizacion,
//   obtenerPorIdOClave,
//   obtenerEstadisticas,
//   obtenerPorCURP,        
//   obtenerPorCorreo,      
//   obtenerPorNombreOrganizacionExacto  } from  "../../controllers/getOrganizador/getOrganizador.controller";
// class RegisterOrganizadorRoutes{
//     public router: Router = Router();
//     constructor(){
//         this.config();
//     }

//     config():void{

//         this.router.post('/registerOrganizador', registrarOrganizador);
//         this.router.put('/:id',actualizarOrganizador);
//         //elminar (soft delete)

//         this.router.delete('/:id/desactivar', desactivarCuenta);

//         //reactivar
//         this.router.post('/:id/reactivar',reactivarCuenta);

//         //Estado de eliminación
//         this.router.get('/:id/estado-eliminacion', obtenerEstadoEliminacion);

//         //eliminar permanentemente (hard delete) - uso interno, no expuesto en rutas públicas
//         this.router.delete('/:id/eliminar-permanentemente', eliminarPermanentemente);

//         //agregar el hard delete en tiempos.


//         //Rutas Get
//         this.router.get('/', obtenerTodos);
//         this.router.get('/:id', obtenerPorId);
//         this.router.get('/clave/:clave_organizacion', obtenerPorClaveOrganizacion);
//         this.router.get('/buscar/:termino', obtenerPorIdOClave);
//         this.router.get('/nombre/:nombre_organizacion',obtenerPorNombreOrganizacionExacto);
//         this.router.get('/estadisticas/resumen', obtenerEstadisticas);
//         this.router.get('/verificar-correo/:correo', obtenerPorCorreo);
//         this.router.get('/verificar-curp/:curp', obtenerPorCURP);
        
//     }
// }
// const registerOrganizadorRoutes = new RegisterOrganizadorRoutes;
// export default registerOrganizadorRoutes.router;