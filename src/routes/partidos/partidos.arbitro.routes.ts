// routes/partidos/partido.routes.ts

import { Router } from "express";
import { PartidoController } from "../../controllers/partidos/partidos.controller";
import { GetPartidosController } from "../../controllers/ligas/partidoController";

class PartidoRoutes {
    public router: Router = Router();
    
    constructor() {
        this.config();
    }
    
    config(): void {
        // Rutas de gestión de partido
        this.router.get('/:id', PartidoController.obtenerPartido);
        this.router.get('/:id/estado', PartidoController.obtenerEstado);
        this.router.get('/:id/puede-iniciar', PartidoController.puedeIniciar);
        this.router.get('/:id/puede-terminar', PartidoController.puedeFinalizar);
        this.router.post('/:id/iniciar', PartidoController.iniciarPartido);
        this.router.post('/:id/finalizar', PartidoController.finalizarPartido);
        
        // Rutas de consulta
        this.router.get('/liga/:idLiga', GetPartidosController.getPartidosByIdLiga);
        this.router.get('/arbitro/:idUsuario', GetPartidosController.getPartidosByIdArbitro);
        this.router.get('/jornada/:idJornada', GetPartidosController.getPartidosByIdJornada);
        this.router.get('/jornada/:idJornada/categoria/:idCategoria',
            GetPartidosController.getPartidosByIdJornadaYCategoria);
        this.router.get('/', GetPartidosController.getAllPartidos);
        this.router.get('/equipo/:idEquipo', GetPartidosController.getPartidosByEquipo);
    }
}

const partidoRoutes = new PartidoRoutes();
export default partidoRoutes.router;