
import { Router } from 'express';
import { actualizarEntrenador } from '../../../controllers/usuario/entrenador/actualizarEntrenador.controller';
import {
    verificarTokenMiddleware,
    requireOrganizador,
    requirePropiaCuentaOAdmin
} from '../../../middleware/auth/auth.middleware';
import { registrarEntrenador } from '../../../controllers/usuario/create/createUsuario.controller';

import {
    obtenerPorId,
    obtenerTodosLosEntrenadores,
    obtenerPorCorreo,
    obtenerPorCURP,
    obtenerPorClaveOrganizacionPaginado,
    obtenerPorClaveOrganizacion
} from '../../../controllers/usuario/entrenador/obtenerEntrenador.controller';

class EntrenadorRoutes {
    public router: Router = Router();

    constructor() {
        this.config();

    }
    config(): void {

        // Actualizar arbitro existente (por ID)
        this.router.put('/entrenadores/:id', requireOrganizador, actualizarEntrenador);

        //Rutas Get
        this.router.get('/entrenadores', requirePropiaCuentaOAdmin, obtenerTodosLosEntrenadores);
        this.router.get('/entrenadores/:id', requirePropiaCuentaOAdmin, obtenerPorId);
        this.router.post('/entrenadores/registrar', requireOrganizador, registrarEntrenador);
        this.router.get('/entrenadores/clave/:clave_organizacion/paginado', requireOrganizador, obtenerPorClaveOrganizacionPaginado);
        this.router.get('/entrenadores/clave/:clave_organizacion', requireOrganizador, obtenerPorClaveOrganizacion);
        this.router.get('/entrenadores/verificar-correo/:correo', requireOrganizador, obtenerPorCorreo);
        this.router.get('/entrenadores/verificar-curp/:curp', requireOrganizador, obtenerPorCURP);
    }
}
const entrenadorRoutes = new EntrenadorRoutes();
export default entrenadorRoutes.router;