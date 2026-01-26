import { Router } from 'express';
import { LigaController } from '../../controllers/ligas/ligas.controller';
import { JornadasController } from '../../controllers/ligas/jornadas/jornadas.controller';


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

        this.router.get('/:id/complementos', LigaController.detalleComplementosLiga);

        this.router.put('/:id/equipos', LigaController.agregarEquipos);
        this.router.get('/:id/equipos', LigaController.obtenerEquiposInscritos);
        this.router.delete('/:id/equipos/:claveEquipo', LigaController.eliminarEquipo);
        this.router.post('/:id/eliminar/equipos', LigaController.eliminarEquipoArray);

        this.router.post('/:id/canchas', LigaController.agregarCancha);
        this.router.put('/:id/canchas', LigaController.agregarCanchas);
        this.router.get('/:id/canchas', LigaController.obtenerCanchasLiga);
        this.router.delete('/:id/canchas/:canchaId', LigaController.eliminarCancha);

        this.router.get('/:idLiga/jornadas', JornadasController.obtenerJornadasConPartidos);



        // Rutas para categorías
        this.router.put('/:id/categorias', LigaController.agregarCategorias);
        this.router.get('/:id/categorias', LigaController.obtenerCategoriasPermitidas);
        this.router.delete('/:id/categorias/:idCategoria', LigaController.eliminarCategoria);
        this.router.post('/:id/categorias/eliminar', LigaController.eliminarCategoriasArray);
    }
}
export default new LigaRoutes().router;