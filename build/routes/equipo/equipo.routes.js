"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const crearEquipo_controller_1 = require("../../controllers/equipo/create/crearEquipo.controller");
const deleteEquipo_controller_1 = require("../../controllers/equipo/delete/deleteEquipo.controller");
const getEquipo_controller_1 = require("../../controllers/equipo/get/getEquipo.controller");
const putEquipo_controller_1 = require("../../controllers/equipo/update/putEquipo.controller");
const upload_middleware_1 = require("../../middleware/upload/upload.middleware");
// routes/usuario.routes.ts
const express_1 = require("express");
class EquipoRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        //Registro de equipo.
        this.router.post('/equipo/registrar', upload_middleware_1.uploadDocumentosEquipo, crearEquipo_controller_1.crearEquipo);
        //Ver todos los equipos.
        this.router.get('/equipo/', getEquipo_controller_1.obtenerTodosLosEquipos);
        //Ver todos los equipos id.
        this.router.get('/equipo/id/:id', getEquipo_controller_1.obtenerPorId);
        //Ver equipos por clave.
        this.router.get('/equipo/clave/:clave_organizacion', getEquipo_controller_1.obtenerPorClaveOrganizacion);
        //Ver equipos por nombre
        this.router.get('/equipo/nombre/:nombre', getEquipo_controller_1.obtenerPorNombre);
        //Ver equipos por claves del organizador.
        this.router.get('/equipo/organizador/:id', getEquipo_controller_1.obtenerPorClaveOrganizacions);
        //Ver equipos por claves de los entrenadores.
        this.router.get('/equipo/entrenador/:id', getEquipo_controller_1.obtenerPorIdEntrenador);
        //Ver estadisticas de equipo agrupadas por liga
        this.router.get('/equipo/id/:id/estadisticas-ligas', getEquipo_controller_1.obtenerEstadisticasLiga);
        ///Update.
        this.router.put('/equipo/:identificador', upload_middleware_1.uploadDocumentosEquipo, putEquipo_controller_1.actualizarDatosEquipo);
        // Gestión de jugadores
        /*this.router.post('/equipo/:identificador/jugador', agregarJugador);
        this.router.put('/equipo/:identificador/jugador/:idJugador', actualizarJugador);
        this.router.delete('/equipo/:identificador/jugador/:idJugador', eliminarJugador);*/
        // ==================== DELETE ====================
        // Soft delete (desactivar)
        this.router.patch('/equipo/:identificador/desactivar', deleteEquipo_controller_1.desactivarEquipo);
        // Reactivar equipo
        this.router.patch('/equipo/:identificador/reactivar', deleteEquipo_controller_1.reactivarEquipo);
        // Hard delete (eliminar permanentemente)
        this.router.delete('/equipo/:identificador/eliminar', deleteEquipo_controller_1.eliminarPermanentemente);
        // Estado de eliminación de un equipo
        this.router.get('/equipo/:identificador/estado-eliminacion', deleteEquipo_controller_1.obtenerEstadoEliminacion);
        // Equipos próximos a eliminarse (admin)
        this.router.get('/equipos/proximos-a-eliminar', deleteEquipo_controller_1.obtenerEquiposProximosAEliminar);
        // Estadísticas de eliminación (admin)
        this.router.get('/equipos/estadisticas-eliminacion', deleteEquipo_controller_1.obtenerEstadisticasEliminacion);
        // Ejecutar limpieza de equipos vencidos (cron job / admin)
        this.router.post('/equipos/limpiar-vencidos', deleteEquipo_controller_1.eliminarEquiposVencidos);
    }
}
const usuarioRoutes = new EquipoRoutes();
exports.default = usuarioRoutes.router;
