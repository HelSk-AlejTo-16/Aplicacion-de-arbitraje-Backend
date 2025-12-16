"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const getParticipante_controller_1 = require("../../../controllers/usuario/Participante/getParticipante.controller");
const putParticipante_controller_1 = require("../../../controllers/usuario/Participante/putParticipante.controller");
const auth_middleware_1 = require("../../../middleware/auth/auth.middleware");
class ParticipanteRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        //
        //this.router.post('/participante')
        // -----------------------------------------------------------
        // RUTAS ESPECÍFICAS (Deben ir PRIMERO)
        // -----------------------------------------------------------
        // Listado completo (Minimal) - Ej: /api/participantes/minimal?clave_organizacion=...
        this.router.get('/minimal', getParticipante_controller_1.obtenerTodosLosParticipantes, auth_middleware_1.requirePropiaCuentaOAdmin);
        // Búsquedas específicas
        this.router.get('/correo/:correo', getParticipante_controller_1.obtenerPorCorreo, auth_middleware_1.requirePropiaCuentaOAdmin);
        this.router.get('/curp/:curp', getParticipante_controller_1.obtenerPorCURP, auth_middleware_1.requirePropiaCuentaOAdmin);
        // -----------------------------------------------------------
        // RUTAS GENERALES
        // -----------------------------------------------------------
        // Listado Paginado Principal
        // URL: /api/participantes?clave_organizacion=ORG-123&pagina=1
        this.router.get('/', getParticipante_controller_1.obtenerPorClaveOrganizacionPaginado, auth_middleware_1.requirePropiaCuentaOAdmin);
        this.router.put('/:id', auth_middleware_1.requireOrganizador, putParticipante_controller_1.actualizarParticipante);
    }
}
const participanteRoutes = new ParticipanteRoutes();
exports.default = participanteRoutes.router;
