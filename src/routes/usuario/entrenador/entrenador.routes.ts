
import { Router } from 'express';
import { actualizarEntrenador } from '../../../controllers/usuario/entrenador/actualizarEntrenador.controller';
import {
    verificarTokenMiddleware,
   
} from '../../../middleware/auth/auth.middleware';
import { registrarEntrenador } from '../../../controllers/usuario/create/createUsuario.controller';
import { uploadDocumentosArbitro } from '../../../middleware/upload/upload.middleware';
import {
    obtenerPorId,
    obtenerTodosLosEntrenadores,
    obtenerPorCorreo,
    obtenerPorCURP,
    obtenerPorClaveOrganizacionPaginado,
    obtenerPorClaveOrganizacion
} from '../../../controllers/usuario/entrenador/obtenerEntrenador.controller';
import { parseFormDataToNested } from '../../../middleware/formDataParser.middleware.ts/formDataParser.middleware';

class EntrenadorRoutes {
    public router: Router = Router();

    constructor() {
        this.config();

    }
    config(): void {

        // Actualizar arbitro existente (por ID)
        this.router.put('/entrenadores/:id',uploadDocumentosArbitro,  actualizarEntrenador);//

        //Rutas Get
        this.router.get('/entrenadores', obtenerTodosLosEntrenadores);
        this.router.get('/entrenadores/:id',  obtenerPorId);
        // this.router.post('/entrenadores/registrar',  registrarEntrenador);
        this.router.get('/entrenadores/clave/:clave_organizacion/paginado',  obtenerPorClaveOrganizacionPaginado);
        this.router.get('/entrenadores/clave/:clave_organizacion',  obtenerPorClaveOrganizacion);
        this.router.get('/entrenadores/verificar-correo/:correo', obtenerPorCorreo);
        this.router.get('/entrenadores/verificar-curp/:curp',  obtenerPorCURP);
    }
}
const entrenadorRoutes = new EntrenadorRoutes();
export default entrenadorRoutes.router;