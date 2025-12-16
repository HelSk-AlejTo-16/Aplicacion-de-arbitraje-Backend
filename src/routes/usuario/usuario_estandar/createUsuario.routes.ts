// routes/usuario.routes.ts
import { Router } from 'express';
import {
  registrarUsuario,
  registrarOrganizador,
  registrarParticipante,
  registrarEntrenador,
  registrarArbitro,
  registrarObservador
} from '../../../controllers/usuario/create/createUsuario.controller';
import { verificarTokenMiddleware,
    requireOrganizador, } from '../../../middleware/auth/auth.middleware';
import {uploadDocumentosParticipante} from '../../../middleware/upload/upload.middleware'
class UsuarioRoutes {
    public router: Router = Router();
    
    constructor() {
        this.config();
    }

    config(): void {
        // Ruta unificada para registro de cualquier tipo de usuario
        this.router.post('/usuarios/registrar/:tipo',requireOrganizador, registrarUsuario);
        
        // Rutas específicas para mejor semántica
        this.router.post('/usuarios/observador/registrar',requireOrganizador, registrarObservador);
        this.router.post('/usuarios/organizador/registrar',requireOrganizador, registrarOrganizador);
        this.router.post('/usuarios/participante/registrar',requireOrganizador,uploadDocumentosParticipante, registrarParticipante);
        this.router.post('/usuarios/entrenador/registrar',requireOrganizador, registrarEntrenador);
 
    }
}

const usuarioRoutes = new UsuarioRoutes();
export default usuarioRoutes.router;