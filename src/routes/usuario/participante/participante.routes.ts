import { Router } from "express";
import { registrarParticipante } from "../../../controllers/usuario/create/createUsuario.controller";
import { uploadDocumentosParticipante } from "../../../middleware/upload/upload.middleware";
import { obtenerTodosLosParticipantes,obtenerPorCorreo,obtenerPorCURP,
    obtenerPorClaveOrganizacionPaginado
} from "../../../controllers/usuario/Participante/getParticipante.controller";
import { actualizarParticipante } from "../../../controllers/usuario/Participante/putParticipante.controller";
import { verificarTokenMiddleware,
    requireOrganizador,requirePropiaCuentaOAdmin } from '../../../middleware/auth/auth.middleware';


class ParticipanteRoutes{
    public router: Router = Router();

    constructor(){
        this.config();
    }

config(): void{
//
//this.router.post('/participante')
// -----------------------------------------------------------
        // RUTAS ESPECÍFICAS (Deben ir PRIMERO)
        // -----------------------------------------------------------

        // Listado completo (Minimal) - Ej: /api/participantes/minimal?clave_organizacion=...
        this.router.get('/minimal', obtenerTodosLosParticipantes,requirePropiaCuentaOAdmin);

      

        // Búsquedas específicas
        this.router.get('/correo/:correo', obtenerPorCorreo,requirePropiaCuentaOAdmin);
        this.router.get('/curp/:curp', obtenerPorCURP,requirePropiaCuentaOAdmin);

        // -----------------------------------------------------------
        // RUTAS GENERALES
        // -----------------------------------------------------------

        // Listado Paginado Principal
        // URL: /api/participantes?clave_organizacion=ORG-123&pagina=1
        this.router.get('/', obtenerPorClaveOrganizacionPaginado,requirePropiaCuentaOAdmin);
  
    
    
  


    this.router.put('/:id',requireOrganizador, actualizarParticipante);
}
}
const participanteRoutes = new ParticipanteRoutes();
export default participanteRoutes.router;