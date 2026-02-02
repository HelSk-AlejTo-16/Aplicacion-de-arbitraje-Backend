// routes/partidos/acta.routes.ts

import { Router } from "express";
import actaPartidoController from "../../controllers/ligas/actaPartidoController";


class ActaPartidoRoutes {
    public router: Router = Router();

    constructor() {
        this.config();
    }

    config(): void {
        // ============================================
        // RUTAS DE ACTA POR LIGA
        // ============================================
        this.router.get('/liga/:ligaId', actaPartidoController.generarActasPorLiga);

        // ============================================
        // RUTAS DE ACTA POR JORNADA
        // ============================================
        this.router.get('/jornada/:jornadaId', actaPartidoController.generarActasPorJornada);

        // ============================================
        // RUTAS DE ACTA POR PARTIDO (DEBEN IR AL FINAL)
        // ============================================
        // Obtener datos del acta sin generar PDF (preview)
        this.router.get('/partido/:partidoId/datos', actaPartidoController.obtenerDatosActa);
        
        // Generar y descargar PDF del acta
        this.router.get('/partido/:partidoId', actaPartidoController.generarActaPartido);
    }
}

const actaPartidoRoutes = new ActaPartidoRoutes();
export default actaPartidoRoutes.router;