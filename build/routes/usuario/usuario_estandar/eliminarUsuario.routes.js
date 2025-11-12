"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const usuarioDelete_controller_1 = require("../../../controllers/usuario/delete/usuarioDelete.controller");
class EliminarUsuarioRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // Ruta para desactivar cuenta (soft delete)
        this.router.get('/desactivar/:id', usuarioDelete_controller_1.desactivarCuenta);
        // Ruta para reactivar cuenta
        this.router.get('/reactivar/:id', usuarioDelete_controller_1.reactivarCuenta);
        // Ruta para eliminar permanentemente (hard delete)
        this.router.delete('/eliminar-permanentemente/:id', usuarioDelete_controller_1.eliminarPermanentemente);
        // Ruta para obtener estado de eliminación
        this.router.get('/estado-eliminacion/:id', usuarioDelete_controller_1.obtenerEstadoEliminacion);
        // Ruta para obtener estadísticas (admin)
        this.router.get('/estadisticas-eliminacion', usuarioDelete_controller_1.obtenerEstadisticasEliminacion);
    }
}
const eliminarUsuarioRoutes = new EliminarUsuarioRoutes();
exports.default = eliminarUsuarioRoutes.router;
