import { Router } from 'express';
import { verificarTokenMiddleware } from '../../middleware/auth/auth.middleware';
import { ComplejoController } from '../../controllers/canchas/complejo.controller';

class ComplejoRoutes {
    public router: Router = Router();

    constructor() {
        this.config();
    }

    config(): void {
        // 1. Agregar lugar completo (Complejo + Canchas)
        this.router.post('/', ComplejoController.crearLugar);

        // 2. Actualizar (Combinado Complejo/Cancha mediante el body)
        this.router.put('/actualizar-lugar', ComplejoController.actualizarLugarCombinado);

        // 3. Listar por organización (Ej: /org/ORG123?conCanchas=true)
        this.router.get('/org/:clave', ComplejoController.listarPorOrganizacion);

        // 4. Detalle de Complejo (incluye sus canchas)
        this.router.get('/:id', ComplejoController.detalleComplejo);

        // 5. Detalle de una sola cancha (incluye info del complejo)
        this.router.get('/cancha/:id', ComplejoController.detalleCancha);
        
        // 6. Baja lógica de Complejo (desactiva todo)
        this.router.delete('/:id', ComplejoController.bajaComplejo);

        // 7. Baja lógica de una sola cancha
        this.router.delete('/cancha/:id', ComplejoController.bajaCancha);
    }
}

export default new ComplejoRoutes().router;