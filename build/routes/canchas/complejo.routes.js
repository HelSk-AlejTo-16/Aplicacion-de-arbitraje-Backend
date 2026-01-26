"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const complejo_controller_1 = require("../../controllers/canchas/complejo.controller");
class ComplejoRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // 1. Agregar lugar completo (Complejo + Canchas)
        this.router.post('/', complejo_controller_1.ComplejoController.crearLugar);
        // 2. Actualizar (Combinado Complejo/Cancha mediante el body)
        this.router.put('/actualizar-lugar', complejo_controller_1.ComplejoController.actualizarLugarCombinado);
        // 3. Listar por organización (Ej: /org/ORG123?conCanchas=true)
        this.router.get('/org/:clave', complejo_controller_1.ComplejoController.listarPorOrganizacion);
        // 4. Detalle de Complejo (incluye sus canchas)
        this.router.get('/:id', complejo_controller_1.ComplejoController.detalleComplejo);
        // 5. Detalle de una sola cancha (incluye info del complejo)
        this.router.get('/cancha/:id', complejo_controller_1.ComplejoController.detalleCancha);
        // 6. Baja lógica de Complejo (desactiva todo)
        this.router.delete('/:id', complejo_controller_1.ComplejoController.bajaComplejo);
        // 7. Baja lógica de una sola cancha
        this.router.delete('/cancha/:id', complejo_controller_1.ComplejoController.bajaCancha);
    }
}
exports.default = new ComplejoRoutes().router;
