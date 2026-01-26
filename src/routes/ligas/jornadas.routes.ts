import { Router } from 'express';
import { LigaController } from '../../controllers/ligas/ligas.controller';
import { JornadasController } from '../../controllers/ligas/jornadas/jornadas.controller';


class JornadasRoutes {

    public router: Router = Router();

    constructor() {
        this.config();
    }

    config(): void {
        this.router.get('/:idLiga/jornadas', JornadasController.obtenerJornadasConPartidos);

    }
}
export default new JornadasRoutes().router;