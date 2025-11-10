// routes/usuario.routes.ts
import { Router } from 'express';
import {
  registrarUsuario,
  registrarOrganizador,
  registrarParticipante,
  registrarEntrenador,
  registrarArbitro
} from '../../../controllers/usuario/Usuario_estandar/usuario.controller';

class UsuarioRoutes {
    public router: Router = Router();
    
    constructor() {
        this.config();
    }

    config(): void {
        // Ruta unificada para registro de cualquier tipo de usuario
        this.router.post('/usuarios/registrar/:tipo', registrarUsuario);
        
        // Rutas específicas para mejor semántica
        this.router.post('/usuarios/organizador/registrar', registrarOrganizador);
        this.router.post('/usuarios/participante/registrar', registrarParticipante);
        this.router.post('/usuarios/entrenador/registrar', registrarEntrenador);
        this.router.post('/usuarios/arbitro/registrar', registrarArbitro);
    }
}

const usuarioRoutes = new UsuarioRoutes();
export default usuarioRoutes.router;