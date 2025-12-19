
import { Router } from 'express';
import { actualizarObservador } from '../../../controllers/usuario/observador/actualizarObservador.controller';
import { verificarTokenMiddleware,
    requireOrganizador,
requirePropiaCuentaOAdmin, } from '../../../middleware/auth/auth.middleware';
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
        this.router.put('/observadores/:id',requireOrganizador,uploadDocumentosObservador,parseFormDataToNested, actualizarObservador);

        this.router.get('/observadores', requireOrganizador,obtenerTodosLosObservadores);
        this.router.get('/observadores/:id', requireOrganizador, requirePropiaCuentaOAdmin, obtenerPorId);
        this.router.post('/observadores/registrar', requireOrganizador, uploadDocumentosObservador, registrarObservador);
        this.router.get('/observadores/clave/:clave_organizacion', requireOrganizador, obtenerPorClaveOrganizacion);
        this.router.get('/observadores/verificar-correo/:correo', requireOrganizador, obtenerPorCorreo);
        this.router.get('/observadores/verificar-curp/:curp', requireOrganizador, obtenerPorCURP);

        // Ruta para desactivar cuenta (soft delete)
        this.router.get('/observadores/desactivar/:id',requirePropiaCuentaOAdmin, desactivarCuenta);

        // Ruta para reactivar cuenta
        this.router.get('/reactivar/:id',requirePropiaCuentaOAdmin, reactivarCuenta);

        // Ruta para eliminar permanentemente (hard delete)
        this.router.delete('/eliminar-permanentemente/:id',requirePropiaCuentaOAdmin, eliminarPermanentemente);

        // Ruta para obtener estado de eliminación
        this.router.get('/estado-eliminacion/:id',requirePropiaCuentaOAdmin, obtenerEstadoEliminacion);

        // Ruta para obtener estadísticas (admin)
        this.router.get('/estadisticas-eliminacion', obtenerEstadisticasEliminacion);
    }
}
const arbitroRoutes = new ObservadorRoutes();
export default arbitroRoutes.router;