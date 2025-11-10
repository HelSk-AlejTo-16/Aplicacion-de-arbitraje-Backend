"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const registerOrganizadorController_1 = require("../../controllers/registerOrganizador/registerOrganizadorController");
const putOrganizador_controller_1 = require("../../controllers/putOrganizador/putOrganizador.controller");
const eliminateOrganizador_controller_1 = require("../../../controllers/old_organizador/eliminateOrganizador/eliminateOrganizador.controller");
const getOrganizador_controller_1 = require("../../controllers/getOrganizador/getOrganizador.controller");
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
        //agregar el hard delete en tiempos.
        //Rutas Get
        this.router.get('/', getOrganizador_controller_1.obtenerTodos);
        this.router.get('/:id', getOrganizador_controller_1.obtenerPorId);
        this.router.get('/clave/:clave_organizacion', getOrganizador_controller_1.obtenerPorClaveOrganizacion);
        this.router.get('/buscar/:termino', getOrganizador_controller_1.obtenerPorIdOClave);
        this.router.get('/nombre/:nombre_organizacion', getOrganizador_controller_1.obtenerPorNombreOrganizacionExacto);
        this.router.get('/estadisticas/resumen', getOrganizador_controller_1.obtenerEstadisticas);
        this.router.get('/verificar-correo/:correo', getOrganizador_controller_1.obtenerPorCorreo);
        this.router.get('/verificar-curp/:curp', getOrganizador_controller_1.obtenerPorCURP);
    }
}
const registerOrganizadorRoutes = new RegisterOrganizadorRoutes;
exports.default = registerOrganizadorRoutes.router;
