import { Router } from 'express';
import { LigaController } from '../../controllers/ligas/ligas.controller';
import JornadasController from '../../controllers/ligas/jornadas/jornadas.controller';


class JornadasRoutes {

    public router: Router = Router();

    constructor() {
        this.config();
    }

    config(): void {
        this.router.get('/jornadas-unificado/:idLiga', JornadasController.obtenerJornadasUnificado);

        // Procesar operaciones múltiples
        this.router.post('/procesar-operaciones', JornadasController.procesarOperaciones);

        // Mantener compatibilidad con el método existente
        this.router.post('/guardar-jornadas', JornadasController.guardarJornadasNuevas);

    }
}
export default new JornadasRoutes().router;