"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const upload_middleware_1 = require("../../../middleware/upload/upload.middleware");
const getParticipante_controller_1 = require("../../../controllers/usuario/Participante/getParticipante.controller");
const putParticipante_controller_1 = require("../../../controllers/usuario/Participante/putParticipante.controller");
const auth_middleware_1 = require("../../../middleware/auth/auth.middleware");
const formDataParser_middleware_1 = require("../../../middleware/formDataParser.middleware.ts/formDataParser.middleware");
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
        // Resumen sin equipo
        // GET /api/participantes/resumen-sin-equipo?clave_organizacion=ORG-001
        this.router.get('/resumen-sin-equipo', getParticipante_controller_1.obtenerResumenSinEquipo);
        // Listado completo (Minimal) - Ej: /api/participantes/minimal?clave_organizacion=...
        this.router.get('/minimal', getParticipante_controller_1.obtenerTodosLosParticipantes, auth_middleware_1.requirePropiaCuentaOAdmin);
        // Búsquedas específicas
        this.router.get('/correo/:correo', getParticipante_controller_1.obtenerPorCorreo);
        this.router.get('/curp/:curp', getParticipante_controller_1.obtenerPorCURP);
        this.router.get('/:id', getParticipante_controller_1.obtenerPorId);
        // -----------------------------------------------------------
        // RUTAS GENERALES
        // -----------------------------------------------------------
        // Listado Paginado Principal
        // URL: /api/participantes?clave_organizacion=ORG-123&pagina=1
        this.router.get('/clave/paginado', getParticipante_controller_1.obtenerPorClaveOrganizacionPaginado);
        this.router.put('/:id', auth_middleware_1.requireOrganizador, upload_middleware_1.uploadDocumentosParticipante, formDataParser_middleware_1.parseFormDataToNested, putParticipante_controller_1.actualizarParticipante);
    }
}
const participanteRoutes = new ParticipanteRoutes();
exports.default = participanteRoutes.router;
