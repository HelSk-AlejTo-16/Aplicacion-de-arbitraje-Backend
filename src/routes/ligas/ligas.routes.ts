import { Router } from 'express';
import { LigaController } from '../../controllers/ligas/ligas.controller';


class LigaRoutes {

    public router: Router = Router();

    constructor() {
        this.config();
    }

    config(): void {
        this.router.post('/registrar', LigaController.crearLiga);

        this.router.get('/organizador/:clave', LigaController.listarPorOrganizador);
        this.router.get('/:id', LigaController.detalleLiga);
        this.router.get('/', LigaController.listarTodas);
        this.router.get('/:id/debug', LigaController.debugLiga);

        this.router.put('/:id/equipos', LigaController.agregarEquipos);
        this.router.get('/:id/equipos', LigaController.obtenerEquiposInscritos);
        this.router.delete('/:id/equipos/:claveEquipo', LigaController.eliminarEquipo);
           this.router.post('/:id/eliminar/equipos', LigaController.eliminarEquipoArray);
    }
}
export default new LigaRoutes().router;