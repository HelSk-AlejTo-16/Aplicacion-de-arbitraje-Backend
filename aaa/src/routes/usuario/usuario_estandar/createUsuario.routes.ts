// routes/usuario.routes.ts
import { Router } from 'express';
import multer from 'multer'; // Importa multer
import {
  registrarUsuario,
  registrarOrganizador,
  registrarParticipante,
  registrarEntrenador,
  registrarArbitro,
  registrarObservador
} from '../../../controllers/usuario/create/createUsuario.controller';
import { verificarTokenMiddleware,
    requireRole,
    authRole,
    TipoUsuario, } from '../../../middleware/auth/auth.middleware';
import {uploadDocumentosArbitro, uploadDocumentosEntrenador, uploadDocumentosObservador, uploadDocumentosOrganizador, uploadDocumentosParticipante} from '../../../middleware/upload/upload.middleware'
import { parseFormDataToNested } from '../../../middleware/formDataParser.middleware.ts/formDataParser.middleware';
class UsuarioRoutes {
    public router: Router = Router();
    
    constructor() {
        this.config();
    }

    config(): void {
        // Ruta unificada para registro de cualquier tipo de usuario
        this.router.post('/usuarios/registrar/:tipo',authRole([TipoUsuario.ORGANIZADOR]),uploadDocumentosParticipante,parseFormDataToNested, registrarUsuario);
        
        // Rutas específicas para mejor semántica
        this.router.post('/usuarios/organizador/registrar',verificarTokenMiddleware,uploadDocumentosOrganizador,parseFormDataToNested, registrarOrganizador);
        this.router.post('/participantes/registrar',authRole([TipoUsuario.ORGANIZADOR, TipoUsuario.ENTRENADOR]),uploadDocumentosParticipante,parseFormDataToNested, registrarParticipante);

        this.router.post('/usuarios/entrenador/registrar',authRole([TipoUsuario.ORGANIZADOR]),uploadDocumentosEntrenador,parseFormDataToNested, registrarEntrenador);
        this.router.post('/usuarios/arbitro/registrar',...authRole([TipoUsuario.ORGANIZADOR]),uploadDocumentosArbitro,parseFormDataToNested,registrarArbitro);

        this.router.post('/usuarios/observador/registrar',authRole([TipoUsuario.ORGANIZADOR, TipoUsuario.ENTRENADOR]),uploadDocumentosObservador, registrarObservador);
       
        
      

    }
}

const usuarioRoutes = new UsuarioRoutes();
export default usuarioRoutes.router;