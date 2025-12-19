"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const actualizarObservador_controller_1 = require("../../../controllers/usuario/observador/actualizarObservador.controller");
const auth_middleware_1 = require("../../../middleware/auth/auth.middleware");
const createUsuario_controller_1 = require("../../../controllers/usuario/create/createUsuario.controller");
const obtenerObservador_controller_1 = require("../../../controllers/usuario/observador/obtenerObservador.controller");
const usuarioDelete_controller_1 = require("../../../controllers/usuario/delete/usuarioDelete.controller");
const upload_middleware_1 = require("../../../middleware/upload/upload.middleware");
const formDataParser_middleware_1 = require("../../../middleware/formDataParser.middleware.ts/formDataParser.middleware");
class ObservadorRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        this.router.put('/observadores/:id', auth_middleware_1.requireOrganizador, upload_middleware_1.uploadDocumentosObservador, formDataParser_middleware_1.parseFormDataToNested, actualizarObservador_controller_1.actualizarObservador);
        this.router.get('/observadores', auth_middleware_1.requireOrganizador, obtenerObservador_controller_1.obtenerTodosLosObservadores);
        this.router.get('/observadores/:id', auth_middleware_1.requireOrganizador, auth_middleware_1.requirePropiaCuentaOAdmin, obtenerObservador_controller_1.obtenerPorId);
        this.router.post('/observadores/registrar', auth_middleware_1.requireOrganizador, upload_middleware_1.uploadDocumentosObservador, createUsuario_controller_1.registrarObservador);
        this.router.get('/observadores/clave/:clave_organizacion', auth_middleware_1.requireOrganizador, obtenerObservador_controller_1.obtenerPorClaveOrganizacion);
        this.router.get('/observadores/verificar-correo/:correo', auth_middleware_1.requireOrganizador, obtenerObservador_controller_1.obtenerPorCorreo);
        this.router.get('/observadores/verificar-curp/:curp', auth_middleware_1.requireOrganizador, obtenerObservador_controller_1.obtenerPorCURP);
        // Ruta para desactivar cuenta (soft delete)
        this.router.get('/observadores/desactivar/:id', auth_middleware_1.requirePropiaCuentaOAdmin, usuarioDelete_controller_1.desactivarCuenta);
        // Ruta para reactivar cuenta
        this.router.get('/reactivar/:id', auth_middleware_1.requirePropiaCuentaOAdmin, usuarioDelete_controller_1.reactivarCuenta);
        // Ruta para eliminar permanentemente (hard delete)
        this.router.delete('/eliminar-permanentemente/:id', auth_middleware_1.requirePropiaCuentaOAdmin, usuarioDelete_controller_1.eliminarPermanentemente);
        // Ruta para obtener estado de eliminación
        this.router.get('/estado-eliminacion/:id', auth_middleware_1.requirePropiaCuentaOAdmin, usuarioDelete_controller_1.obtenerEstadoEliminacion);
        // Ruta para obtener estadísticas (admin)
        this.router.get('/estadisticas-eliminacion', usuarioDelete_controller_1.obtenerEstadisticasEliminacion);
    }
}
const arbitroRoutes = new ObservadorRoutes();
exports.default = arbitroRoutes.router;
