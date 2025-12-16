import { Router } from 'express';
import {
  desactivarCuenta,
  reactivarCuenta,
  eliminarPermanentemente,
  obtenerEstadoEliminacion,
  obtenerEstadisticasEliminacion
} from '../../../controllers/usuario/delete/usuarioDelete.controller';
import { verificarTokenMiddleware,
    requireOrganizador,
requirePropiaCuentaOAdmin } from '../../../middleware/auth/auth.middleware';

class EliminarUsuarioRoutes {
    public router: Router = Router();
    
    constructor() {
        this.config();
    }

    config(): void {
        // Ruta para desactivar cuenta (soft delete)
        this.router.get('/desactivar/:id',requirePropiaCuentaOAdmin, desactivarCuenta);
        
        // Ruta para reactivar cuenta
        this.router.get('/reactivar/:id',requirePropiaCuentaOAdmin, reactivarCuenta);
        
        // Ruta para eliminar permanentemente (hard delete)
        this.router.delete('/eliminar-permanentemente/:id',requireOrganizador, eliminarPermanentemente);
        
        // Ruta para obtener estado de eliminación
        this.router.get('/estado-eliminacion/:id',requirePropiaCuentaOAdmin, obtenerEstadoEliminacion);
        
        // Ruta para obtener estadísticas (admin)
        this.router.get('/estadisticas-eliminacion',requireOrganizador, obtenerEstadisticasEliminacion);
    }
}

const eliminarUsuarioRoutes = new EliminarUsuarioRoutes();
export default eliminarUsuarioRoutes.router;