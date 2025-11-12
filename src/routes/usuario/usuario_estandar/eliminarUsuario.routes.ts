import { Router } from 'express';
import {
  desactivarCuenta,
  reactivarCuenta,
  eliminarPermanentemente,
  obtenerEstadoEliminacion,
  obtenerEstadisticasEliminacion
} from '../../../controllers/usuario/delete/usuarioDelete.controller';
import { verificarTokenMiddleware } from '../../../middleware/auth/auth.middleware';

class EliminarUsuarioRoutes {
    public router: Router = Router();
    
    constructor() {
        this.config();
    }

    config(): void {
        // Ruta para desactivar cuenta (soft delete)
        this.router.patch('/usuarios/desactivar/:id', desactivarCuenta);
        
        // Ruta para reactivar cuenta
        this.router.patch('/usuarios/reactivar/:id', reactivarCuenta);
        
        // Ruta para eliminar permanentemente (hard delete)
        this.router.delete('/usuarios/eliminar-permanentemente/:id', eliminarPermanentemente);
        
        // Ruta para obtener estado de eliminación
        this.router.get('/usuarios/estado-eliminacion/:id', obtenerEstadoEliminacion);
        
        // Ruta para obtener estadísticas (admin)
        this.router.get('/usuarios/estadisticas-eliminacion', obtenerEstadisticasEliminacion);
    }
}

const eliminarUsuarioRoutes = new EliminarUsuarioRoutes();
export default eliminarUsuarioRoutes.router;