"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const registerOrganizadorController_1 = require("../../controllers/registerOrganizador/registerOrganizadorController");
const putOrganizador_controller_1 = require("../../controllers/putOrganizador/putOrganizador.controller");
const eliminateOrganizador_controller_1 = require("../../controllers/eliminateOrganizador/eliminateOrganizador.controller");
class RegisterOrganizadorRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        this.router.post('/registerOrganizador', registerOrganizadorController_1.registrarOrganizador);
        this.router.put('/:id', putOrganizador_controller_1.actualizarOrganizador);
        //elminar (soft delete)
        this.router.delete('/:id/desactivar', eliminateOrganizador_controller_1.desactivarCuenta);
        //reactivar
        this.router.post('/:id/reactivar', eliminateOrganizador_controller_1.reactivarCuenta);
        //Estado de eliminación
        this.router.get('/:id/estado-eliminacion', eliminateOrganizador_controller_1.obtenerEstadoEliminacion);
        //eliminar permanentemente (hard delete) - uso interno, no expuesto en rutas públicas
        this.router.delete('/:id/eliminar-permanentemente', eliminateOrganizador_controller_1.eliminarPermanentemente);
    }
}
const registerOrganizadorRoutes = new RegisterOrganizadorRoutes;
exports.default = registerOrganizadorRoutes.router;
