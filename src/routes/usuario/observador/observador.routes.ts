
import { Router } from 'express';
import { actualizarObservador } from '../../../controllers/usuario/observador/actualizarObservador.controller';
import { verificarTokenMiddleware,
 } from '../../../middleware/auth/auth.middleware';
import { registrarObservador } from '../../../controllers/usuario/create/createUsuario.controller';

import {
    obtenerPorId,
    obtenerTodosLosObservadores,
    obtenerPorClaveOrganizacion,
    obtenerPorCorreo,
    obtenerPorCURP
} from '../../../controllers/usuario/observador/obtenerObservador.controller';
import { desactivarCuenta, eliminarPermanentemente, obtenerEstadisticasEliminacion, obtenerEstadoEliminacion, reactivarCuenta } from '../../../controllers/usuario/delete/usuarioDelete.controller';
import { uploadDocumentosObservador } from '../../../middleware/upload/upload.middleware';
import { parseFormDataToNested } from '../../../middleware/formDataParser.middleware.ts/formDataParser.middleware';

class ObservadorRoutes {
    public router: Router = Router();

    constructor() {
        this.config();

    }
    config(): void {
        this.router.put('/observadores/:id',uploadDocumentosObservador,parseFormDataToNested, actualizarObservador);

        this.router.get('/observadores',obtenerTodosLosObservadores);
        this.router.get('/observadores/:id',  obtenerPorId);
        this.router.post('/observadores/registrar',  uploadDocumentosObservador, registrarObservador);
        this.router.get('/observadores/clave/:clave_organizacion', obtenerPorClaveOrganizacion);
        this.router.get('/observadores/verificar-correo/:correo',  obtenerPorCorreo);
        this.router.get('/observadores/verificar-curp/:curp', obtenerPorCURP);

        // Ruta para desactivar cuenta (soft delete)
        this.router.get('/observadores/desactivar/:id', desactivarCuenta);

        // Ruta para reactivar cuenta
        this.router.get('/reactivar/:id', reactivarCuenta);

        // Ruta para eliminar permanentemente (hard delete)
        this.router.delete('/eliminar-permanentemente/:id', eliminarPermanentemente);

        // Ruta para obtener estado de eliminación
        this.router.get('/estado-eliminacion/:id', obtenerEstadoEliminacion);

        // Ruta para obtener estadísticas (admin)
        this.router.get('/estadisticas-eliminacion', obtenerEstadisticasEliminacion);
    }
}
const arbitroRoutes = new ObservadorRoutes();
export default arbitroRoutes.router;