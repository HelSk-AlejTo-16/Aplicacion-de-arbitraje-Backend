import { crearEquipo } from '../../controllers/equipo/create/crearEquipo.controller';
import { desactivarEquipo, eliminarEquiposVencidos, eliminarPermanentemente, obtenerEquiposProximosAEliminar, obtenerEstadisticasEliminacion, obtenerEstadoEliminacion, reactivarEquipo } from '../../controllers/equipo/delete/deleteEquipo.controller';
import {
    obtenerPorClaveOrganizacion,
    obtenerPorClaveOrganizacions,
    obtenerPorId,
    obtenerPorIdEntrenador,
    obtenerPorNombre,
    obtenerTodosLosEquipos,
    obtenerEstadisticasLiga
} from '../../controllers/equipo/get/getEquipo.controller';
import { actualizarDatosEquipo } from '../../controllers/equipo/update/putEquipo.controller';
import {
    verificarTokenMiddleware,
  
} from '../../middleware/auth/auth.middleware';

import { uploadDocumentosEquipo } from '../../middleware/upload/upload.middleware';
// routes/usuario.routes.ts
import { Router } from 'express';



class EquipoRoutes {
    public router: Router = Router();

    constructor() {
        this.config();
    }

    config(): void {
        //Registro de equipo.
        this.router.post('/equipo/registrar',  uploadDocumentosEquipo, crearEquipo);
        //Ver todos los equipos.
        this.router.get('/equipo/',  obtenerTodosLosEquipos);
        //Ver todos los equipos id.
        this.router.get('/equipo/id/:id',  obtenerPorId);
        //Ver equipos por clave.
        this.router.get('/equipo/clave/:clave_organizacion', obtenerPorClaveOrganizacion);
        //Ver equipos por nombre
        this.router.get('/equipo/nombre/:nombre',  obtenerPorNombre);
        //Ver equipos por claves del organizador.
        this.router.get('/equipo/organizador/:id',  obtenerPorClaveOrganizacions);
        //Ver equipos por claves de los entrenadores.
        this.router.get('/equipo/entrenador/:id',  obtenerPorIdEntrenador);
        //Ver estadisticas de equipo agrupadas por liga
        this.router.get('/equipo/id/:id/estadisticas-ligas', obtenerEstadisticasLiga);


        ///Update.
        this.router.put('/equipo/:identificador',  uploadDocumentosEquipo, actualizarDatosEquipo);

        // Gestión de jugadores
        /*this.router.post('/equipo/:identificador/jugador', agregarJugador);
        this.router.put('/equipo/:identificador/jugador/:idJugador', actualizarJugador);
        this.router.delete('/equipo/:identificador/jugador/:idJugador', eliminarJugador);*/

        // ==================== DELETE ====================
        // Soft delete (desactivar)
        this.router.patch('/equipo/:identificador/desactivar', desactivarEquipo);

        // Reactivar equipo
        this.router.patch('/equipo/:identificador/reactivar',  reactivarEquipo);

        // Hard delete (eliminar permanentemente)
        this.router.delete('/equipo/:identificador/eliminar',  eliminarPermanentemente);

        // Estado de eliminación de un equipo
        this.router.get('/equipo/:identificador/estado-eliminacion',  obtenerEstadoEliminacion);

        // Equipos próximos a eliminarse (admin)
        this.router.get('/equipos/proximos-a-eliminar',  obtenerEquiposProximosAEliminar);

        // Estadísticas de eliminación (admin)
        this.router.get('/equipos/estadisticas-eliminacion',  obtenerEstadisticasEliminacion);

        // Ejecutar limpieza de equipos vencidos (cron job / admin)
        this.router.post('/equipos/limpiar-vencidos',  eliminarEquiposVencidos);

    }
}

const usuarioRoutes = new EquipoRoutes();
export default usuarioRoutes.router;