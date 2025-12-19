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
import { uploadDocumentosOrganizador } from '../../../middleware/upload/upload.middleware';
import { parseFormDataToNested } from '../../../middleware/formDataParser.middleware.ts/formDataParser.middleware';
class OrganizadorRoutes {
    public router: Router = Router();

    constructor() {
        this.config();
    }

    config(): void {
        // Actualizar organizador existente (por ID o clave_organizacion)
       this.router.put('/organizadores/:id',requireOrganizador,uploadDocumentosOrganizador,parseFormDataToNested, actualizarOrganizador);
        this.router.post('/organizadores/registrar',uploadDocumentosOrganizador, registrarOrganizador);
    }
}

const organizadorRoutes = new OrganizadorRoutes();
export default organizadorRoutes.router;