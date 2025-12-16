"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// routes/organizador.routes.ts
const express_1 = require("express");
//import { actualizarOrganizador } from '../../../controllers/usuario/organizador/actualizarOrganizador.controller';
const createUsuario_controller_1 = require("../../../controllers/usuario/create/createUsuario.controller");
const actualizarOrganizador_controller_1 = require("../../../controllers/usuario/organizador/actualizarOrganizador.controller");
const auth_middleware_1 = require("../../../middleware/auth/auth.middleware");
class OrganizadorRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // Actualizar organizador existente (por ID o clave_organizacion)
        this.router.put('/organizadores/:id', auth_middleware_1.requireOrganizador, actualizarOrganizador_controller_1.actualizarOrganizador);
        this.router.post('/organizadores/registrar', createUsuario_controller_1.registrarOrganizador);
    }
}
const organizadorRoutes = new OrganizadorRoutes();
exports.default = organizadorRoutes.router;
