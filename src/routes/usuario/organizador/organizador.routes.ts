// routes/organizador.routes.ts
import { Router } from 'express';
import { actualizarOrganizador } from '../../../controllers/usuario/Organizador/actualizarOrganizador.controller';
import { verificarTokenMiddleware } from '../../../middleware/auth/auth.middleware';
import {
    registrarOrganizador,
} from '../../../controllers/usuario/Usuario_estandar/usuario.controller';

class OrganizadorRoutes {
    public router: Router = Router();

    constructor() {
        this.config();
    }

    config(): void {
        // Actualizar organizador existente (por ID o clave_organizacion)
        this.router.put('/organizadores/:id', actualizarOrganizador);
        this.router.post('/organizadores/registrar', registrarOrganizador);
    }
}

const organizadorRoutes = new OrganizadorRoutes();
export default organizadorRoutes.router;