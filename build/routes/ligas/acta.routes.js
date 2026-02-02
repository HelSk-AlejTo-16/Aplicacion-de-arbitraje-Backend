"use strict";
// routes/partidos/acta.routes.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const actaPartidoController_1 = __importDefault(require("../../controllers/ligas/actaPartidoController"));
class ActaPartidoRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // ============================================
        // RUTAS DE ACTA POR LIGA
        // ============================================
        this.router.get('/liga/:ligaId', actaPartidoController_1.default.generarActasPorLiga);
        // ============================================
        // RUTAS DE ACTA POR JORNADA
        // ============================================
        this.router.get('/jornada/:jornadaId', actaPartidoController_1.default.generarActasPorJornada);
        // ============================================
        // RUTAS DE ACTA POR PARTIDO (DEBEN IR AL FINAL)
        // ============================================
        // Obtener datos del acta sin generar PDF (preview)
        this.router.get('/partido/:partidoId/datos', actaPartidoController_1.default.obtenerDatosActa);
        // Generar y descargar PDF del acta
        this.router.get('/partido/:partidoId', actaPartidoController_1.default.generarActaPartido);
    }
}
const actaPartidoRoutes = new ActaPartidoRoutes();
exports.default = actaPartidoRoutes.router;
