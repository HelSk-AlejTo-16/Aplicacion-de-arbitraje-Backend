import { Router } from "express";
import { PartidoController } from "../../controllers/partidos/partidos.controller";
import { GetPartidosController } from "../../controllers/ligas/partidoController";

class PartidoRoutes {
    public router: Router = Router();

    constructor() {
        this.config();
    }

    config(): void {
        this.router.get('/:id', PartidoController.obtenerPartido);

        this.router.get('/:id/estado', PartidoController.obtenerEstado);

        this.router.get('/:id/puede-iniciar', PartidoController.puedeIniciar);

        this.router.get('/:id/puede-terminar', PartidoController.puedeFinalizar)

        this.router.post('/:id/iniciar', PartidoController.iniciarPartido);

        this.router.post('/:id/finalizar', PartidoController.finalizarPartido);

        this.router.get('/liga/:idLiga', GetPartidosController.getPartidosByIdLiga);

        // GET: Obtener partidos por ID de árbitro
        this.router.get('/arbitro/:idUsuario', GetPartidosController.getPartidosByIdArbitro);

        // GET: Obtener partidos por ID de jornada
        this.router.get('/jornada/:idJornada', GetPartidosController.getPartidosByIdJornada);

        // GET: Obtener partidos por ID de jornada y categoría
        this.router.get('/jornada/:idJornada/categoria/:idCategoria',
            GetPartidosController.getPartidosByIdJornadaYCategoria);

        // ========== RUTAS CON FILTROS Y PAGINACIÓN ==========

        // GET: Obtener todos los partidos con filtros opcionales
        // Ejemplos de uso:
        //   - /partidos?liga=123
        //   - /partidos?jornada=456
        //   - /partidos?jornada=456&categoria=789
        //   - /partidos?arbitro=user123
        //   - /partidos?liga=123&limite=10&pagina=1
        //   - /partidos?liga=123&estado=pendiente
        this.router.get('/', GetPartidosController.getAllPartidos);

        // ========== RUTAS PARA FUTURA IMPLEMENTACIÓN ==========

        // GET: Obtener partidos por equipo (EN DESARROLLO)
        this.router.get('/equipo/:idEquipo', GetPartidosController.getPartidosByEquipo);

    }
}
const partidoRoutes = new PartidoRoutes();
export default partidoRoutes.router;