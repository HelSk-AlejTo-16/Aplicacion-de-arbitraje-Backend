"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const actualizarEntrenador_controller_1 = require("../../../controllers/usuario/entrenador/actualizarEntrenador.controller");
const createUsuario_controller_1 = require("../../../controllers/usuario/create/createUsuario.controller");
const upload_middleware_1 = require("../../../middleware/upload/upload.middleware");
const obtenerEntrenador_controller_1 = require("../../../controllers/usuario/entrenador/obtenerEntrenador.controller");
class EntrenadorRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // Actualizar arbitro existente (por ID)
        this.router.put('/entrenadores/:id', upload_middleware_1.uploadDocumentosArbitro, actualizarEntrenador_controller_1.actualizarEntrenador); //
        //Rutas Get
        this.router.get('/entrenadores', obtenerEntrenador_controller_1.obtenerTodosLosEntrenadores);
        this.router.get('/entrenadores/:id', obtenerEntrenador_controller_1.obtenerPorId);
        this.router.post('/entrenadores/registrar', createUsuario_controller_1.registrarEntrenador);
        this.router.get('/entrenadores/clave/:clave_organizacion/paginado', obtenerEntrenador_controller_1.obtenerPorClaveOrganizacionPaginado);
        this.router.get('/entrenadores/clave/:clave_organizacion', obtenerEntrenador_controller_1.obtenerPorClaveOrganizacion);
        this.router.get('/entrenadores/verificar-correo/:correo', obtenerEntrenador_controller_1.obtenerPorCorreo);
        this.router.get('/entrenadores/verificar-curp/:curp', obtenerEntrenador_controller_1.obtenerPorCURP);
    }
}
const entrenadorRoutes = new EntrenadorRoutes();
exports.default = entrenadorRoutes.router;
