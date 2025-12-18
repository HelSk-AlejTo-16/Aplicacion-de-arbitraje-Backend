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
    requireOrganizador, } from '../../../middleware/auth/auth.middleware';
import {uploadDocumentosParticipante} from '../../../middleware/upload/upload.middleware'
class UsuarioRoutes {
    public router: Router = Router();
    
    constructor() {
        this.config();
    }

    config(): void {
        // Ruta unificada para registro de cualquier tipo de usuario
        this.router.post('/usuarios/registrar/:tipo',requireOrganizador,uploadDocumentosParticipante, registrarUsuario);
        
        // Rutas específicas para mejor semántica
        this.router.post('/usuarios/observador/registrar',requireOrganizador, registrarObservador);
        this.router.post('/usuarios/organizador/registrar',requireOrganizador, registrarOrganizador);
        this.router.post('/participantes/registrar',requireOrganizador,uploadDocumentosParticipante, registrarParticipante);
        this.router.post('/usuarios/entrenador/registrar',requireOrganizador, registrarEntrenador);
 
        this.router.post('/usuarios/observador/registrar', registrarObservador);
        this.router.post('/usuarios/organizador/registrar', registrarOrganizador);
        
        this.router.post('/usuarios/entrenador/registrar', registrarEntrenador);

    }
}

const usuarioRoutes = new UsuarioRoutes();
export default usuarioRoutes.router;