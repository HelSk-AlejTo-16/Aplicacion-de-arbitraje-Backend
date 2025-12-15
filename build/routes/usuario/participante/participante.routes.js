"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const getParticipante_controller_1 = require("../../../controllers/usuario/Participante/getParticipante.controller");
const putParticipante_controller_1 = require("../../../controllers/usuario/Participante/putParticipante.controller");
class ParticipanteRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        //
        //this.router.post('/participante')
        // GET - Listar todos
        this.router.get('/participantes/', getParticipante_controller_1.listarParticipantes);
        // GET - Listar por categoría
        this.router.get('/participantes/categoria/:id_categoria', getParticipante_controller_1.listarPorCategoria);
        // GET - Obtener por ID (al final para que no interfiera)
        this.router.get('/participantes/:id', getParticipante_controller_1.obtenerParticipantePorId);
        this.router.put('/participantes/:id', putParticipante_controller_1.actualizarParticipante);
    }
}
const participanteRoutes = new ParticipanteRoutes();
exports.default = participanteRoutes.router;
