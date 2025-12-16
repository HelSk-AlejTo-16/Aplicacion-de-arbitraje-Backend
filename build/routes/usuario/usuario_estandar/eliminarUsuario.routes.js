"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const usuarioDelete_controller_1 = require("../../../controllers/usuario/delete/usuarioDelete.controller");
const auth_middleware_1 = require("../../../middleware/auth/auth.middleware");
class EliminarUsuarioRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // Ruta para desactivar cuenta (soft delete)
        this.router.get('/desactivar/:id', auth_middleware_1.requirePropiaCuentaOAdmin, usuarioDelete_controller_1.desactivarCuenta);
        // Ruta para reactivar cuenta
        this.router.get('/reactivar/:id', auth_middleware_1.requirePropiaCuentaOAdmin, usuarioDelete_controller_1.reactivarCuenta);
        // Ruta para eliminar permanentemente (hard delete)
        this.router.delete('/eliminar-permanentemente/:id', auth_middleware_1.requireOrganizador, usuarioDelete_controller_1.eliminarPermanentemente);
        // Ruta para obtener estado de eliminación
        this.router.get('/estado-eliminacion/:id', auth_middleware_1.requirePropiaCuentaOAdmin, usuarioDelete_controller_1.obtenerEstadoEliminacion);
        // Ruta para obtener estadísticas (admin)
        this.router.get('/estadisticas-eliminacion', auth_middleware_1.requireOrganizador, usuarioDelete_controller_1.obtenerEstadisticasEliminacion);
    }
}
const eliminarUsuarioRoutes = new EliminarUsuarioRoutes();
exports.default = eliminarUsuarioRoutes.router;
