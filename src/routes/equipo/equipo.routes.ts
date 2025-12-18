import { crearEquipo } from '../../controllers/equipo/create/crearEquipo.controller';
import { desactivarEquipo, eliminarEquiposVencidos, eliminarPermanentemente, obtenerEquiposProximosAEliminar, obtenerEstadisticasEliminacion, obtenerEstadoEliminacion, reactivarEquipo } from '../../controllers/equipo/delete/deleteEquipo.controller';
import { obtenerPorClaveOrganizacion,
     obtenerPorClaveOrganizacions, 
     obtenerPorId , 
     obtenerPorIdEntrenador,  
     obtenerPorNombre, 
     obtenerTodosLosEquipos } from '../../controllers/equipo/get/getEquipo.controller';
import { actualizarDatosEquipo, actualizarJugador, agregarJugador, eliminarJugador } from '../../controllers/equipo/update/putEquipo.controller';
import { verificarTokenMiddleware,
    requireOrganizador,
requirePropiaCuentaOAdmin } from '../../middleware/auth/auth.middleware';

import {uploadDocumentosEquipo} from '../../middleware/upload/upload.middleware';
// routes/usuario.routes.ts
import { Router } from 'express';



class EquipoRoutes {
    public router: Router = Router();
    
    constructor() {
        this.config();
    }

    config(): void {
        //Registro de equipo.
       this.router.post('/equipo/registrar',requireOrganizador,uploadDocumentosEquipo, crearEquipo);
        //Ver todos los equipos.
       this.router.get('/equipo/',requireOrganizador, requirePropiaCuentaOAdmin, obtenerTodosLosEquipos);
        //Ver todos los equipos id.
       this.router.get('/equipo/id/:id',requireOrganizador, requirePropiaCuentaOAdmin,obtenerPorId);
        //Ver equipos por clave.
       this.router.get('/equipo/clave/:clave_organizacion',requireOrganizador, requirePropiaCuentaOAdmin,obtenerPorClaveOrganizacion);
        //Ver equipos por nombre
       this.router.get('/equipo/nombre/:nombre',requirePropiaCuentaOAdmin,obtenerPorNombre);
        //Ver equipos por claves del organizador.
       this.router.get('/equipo/organizador/:id',requirePropiaCuentaOAdmin,obtenerPorClaveOrganizacions);
        //Ver equipos por claves de los entrenadores.
       this.router.get('/equipo/entrenador/:id',requirePropiaCuentaOAdmin,obtenerPorIdEntrenador);


       ///Update.

       this.router.put('/equipo/:identificador',requirePropiaCuentaOAdmin,uploadDocumentosEquipo, actualizarDatosEquipo);
     
          // Gestión de jugadores
    /*this.router.post('/equipo/:identificador/jugador', agregarJugador);
    this.router.put('/equipo/:identificador/jugador/:idJugador', actualizarJugador);
    this.router.delete('/equipo/:identificador/jugador/:idJugador', eliminarJugador);*/

    // ==================== DELETE ====================
    // Soft delete (desactivar)
    this.router.patch('/equipo/:identificador/desactivar',requirePropiaCuentaOAdmin, desactivarEquipo);
    
    // Reactivar equipo
    this.router.patch('/equipo/:identificador/reactivar',requirePropiaCuentaOAdmin, reactivarEquipo);
    
    // Hard delete (eliminar permanentemente)
    this.router.delete('/equipo/:identificador/eliminar',requirePropiaCuentaOAdmin, eliminarPermanentemente);
    
    // Estado de eliminación de un equipo
    this.router.get('/equipo/:identificador/estado-eliminacion',requirePropiaCuentaOAdmin, obtenerEstadoEliminacion);
    
    // Equipos próximos a eliminarse (admin)
    this.router.get('/equipos/proximos-a-eliminar',requireOrganizador, obtenerEquiposProximosAEliminar);
    
    // Estadísticas de eliminación (admin)
    this.router.get('/equipos/estadisticas-eliminacion', requireOrganizador, obtenerEstadisticasEliminacion);
    
    // Ejecutar limpieza de equipos vencidos (cron job / admin)
    this.router.post('/equipos/limpiar-vencidos',requireOrganizador, eliminarEquiposVencidos);

}
}

const usuarioRoutes = new EquipoRoutes();
export default usuarioRoutes.router;