// routes/organizador.routes.ts
import { Router } from 'express';
//import { actualizarOrganizador } from '../../../controllers/usuario/organizador/actualizarOrganizador.controller';
import {
    registrarOrganizador,
} from '../../../controllers/usuario/create/createUsuario.controller';
import { actualizarOrganizador } from '../../../controllers/usuario/organizador/actualizarOrganizador.controller';
import { verificarTokenMiddleware,
    requireOrganizador,
requirePropiaCuentaOAdmin } from '../../../middleware/auth/auth.middleware';
class OrganizadorRoutes {
    public router: Router = Router();

    constructor() {
        this.config();
    }

    config(): void {
        // Actualizar organizador existente (por ID o clave_organizacion)
       this.router.put('/organizadores/:id',requireOrganizador, actualizarOrganizador);
        this.router.post('/organizadores/registrar', registrarOrganizador);
    }
}

const organizadorRoutes = new OrganizadorRoutes();
export default organizadorRoutes.router;