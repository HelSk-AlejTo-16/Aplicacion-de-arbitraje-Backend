"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const jornadas_controller_1 = __importDefault(require("../../controllers/ligas/jornadas/jornadas.controller"));
class JornadasRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        this.router.get('/jornadas-unificado/:idLiga', jornadas_controller_1.default.obtenerJornadasUnificado);
        // Procesar operaciones múltiples
        this.router.post('/procesar-operaciones', jornadas_controller_1.default.procesarOperaciones);
        // Mantener compatibilidad con el método existente
        this.router.post('/guardar-jornadas', jornadas_controller_1.default.guardarJornadasNuevas);
    }
}
exports.default = new JornadasRoutes().router;
