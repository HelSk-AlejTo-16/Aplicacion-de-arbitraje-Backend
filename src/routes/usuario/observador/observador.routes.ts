
import { Router } from 'express';
import { actualizarObservador } from '../../../controllers/usuario/observador/actualizarObservador.controller';
import { verificarTokenMiddleware } from '../../../middleware/auth/auth.middleware';
import { registrarObservador } from '../../../controllers/usuario/create/createUsuario.controller';

import {
    obtenerPorId,
    obtenerTodosLosObservadores,
    obtenerPorClaveOrganizacion,
    obtenerPorCorreo,
    obtenerPorCURP
} from '../../../controllers/usuario/observador/obtenerObservador.controller';

class ObservadorRoutes {
    public router: Router = Router();

    constructor() {
        this.config();

    }
    config(): void {
        this.router.put('/observadores/:id', actualizarObservador);

        this.router.get('/observadores', obtenerTodosLosObservadores);
        this.router.get('/observadores/:id', obtenerPorId);
        this.router.post('/observadores/registrar', registrarObservador);
        this.router.get('/observadores/clave/:clave_organizacion', obtenerPorClaveOrganizacion);
        this.router.get('/observadores/verificar-correo/:correo', obtenerPorCorreo);
        this.router.get('/observadores/verificar-curp/:curp', obtenerPorCURP);
    }
}
const arbitroRoutes = new ObservadorRoutes();
export default arbitroRoutes.router;