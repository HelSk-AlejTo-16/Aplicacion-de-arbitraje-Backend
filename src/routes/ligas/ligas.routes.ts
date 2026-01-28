import { Router } from 'express';
import { LigaController } from '../../controllers/ligas/ligas.controller';

class LigaRoutes {
    public router: Router = Router();

    constructor() {
        this.config();
    }

    config(): void {
        // CRUD básico de ligas
        this.router.post('/registrar', LigaController.crearLiga);
        this.router.get('/organizador/:clave', LigaController.listarPorOrganizador);
        this.router.get('/:id', LigaController.detalleLiga);
        this.router.get('/', LigaController.listarTodas);
        this.router.get('/:id/debug', LigaController.debugLiga);
        this.router.get('/:id/complementos', LigaController.detalleComplementosLiga);

        // Rutas para equipos
        this.router.put('/:id/equipos', LigaController.agregarEquipos);
        this.router.get('/:id/equipos', LigaController.obtenerEquiposInscritos);
        this.router.delete('/:id/equipos/:claveEquipo', LigaController.eliminarEquipo);
        this.router.post('/:id/eliminar/equipos', LigaController.eliminarEquipoArray);

        // Rutas para canchas
        this.router.post('/:id/canchas', LigaController.agregarCancha);
        this.router.put('/:id/canchas', LigaController.agregarCanchas);
        this.router.get('/:id/canchas', LigaController.obtenerCanchasLiga);
        this.router.delete('/:id/canchas/:canchaId', LigaController.eliminarCancha);

        // Rutas para categorías
        this.router.put('/:id/categorias', LigaController.agregarCategorias);
        this.router.get('/:id/categorias', LigaController.obtenerCategoriasPermitidas);
        this.router.delete('/:id/categorias/:idCategoria', LigaController.eliminarCategoria);
        this.router.post('/:id/categorias/eliminar', LigaController.eliminarCategoriasArray);

        // ========== RUTAS PARA ÁRBITROS ==========
        
        // POST: Agregar múltiples árbitros a una liga
        this.router.put('/:id/arbitros', LigaController.agregarArbitros);
        
        // GET: Obtener árbitros inscritos en la liga
        this.router.get('/:id/arbitros', LigaController.obtenerArbitrosInscritos);

        // DELETE: Eliminar un árbitro específico
        this.router.delete('/:id/arbitros/:claveArbitro', LigaController.eliminarArbitro);
        
        // DELETE: Eliminar múltiples árbitros
        this.router.post('/:id/arbitros/eliminar', LigaController.eliminarArbitrosArray);
    }
}

export default new LigaRoutes().router;