// routes/partidos.routes.ts
import { Router } from 'express';
import { GetPartidosController } from '../../controllers/ligas/partidoController';


class PartidosRoutes {
    public router: Router = Router();

    constructor() {
        this.config();
    }

    config(): void {
        // ========== RUTAS PRINCIPALES ==========
        
        // GET: Obtener partidos por ID de liga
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

export default new PartidosRoutes().router;