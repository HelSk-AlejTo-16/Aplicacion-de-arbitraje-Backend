import { Router } from 'express';
import GetUsuarioController from '../../../controllers/usuario/get/getUsuario.controller';
import { verificarTokenMiddleware,
     } from '../../../middleware/auth/auth.middleware';
class GetOrganizadorRoutes {
    public router: Router = Router();
    
    constructor() {
        this.config();
    }

    config(): void {
        // Obtener todos los organizadores con filtros
        this.router.get('/:tipo',GetUsuarioController.obtenerTodos);
        
        // Obtener organizador por ID
        this.router.get('/organizador/id/:id',GetUsuarioController.obtenerPorId);
        
        // Obtener organizador por clave de organización
        this.router.get('/:tipo/clave/:clave', GetUsuarioController.obtenerPorClaveOrganizacion);
        
        // Obtener organizador por correo
        this.router.get('/organizador/correo/:correo', GetUsuarioController.obtenerPorCorreo);
        
        // Obtener organizador por CURP
        this.router.get('/organizador/curp/:curp', GetUsuarioController.obtenerPorCURP);
        
        // Obtener organizador por INE
        this.router.get('/organizador/ine/:ine', GetUsuarioController.obtenerPorINE);
        
        // Búsqueda avanzada de organizadores
        this.router.post('/:tipo/buscar-avanzado', GetUsuarioController.buscarUsuariosAvanzado);
        //garay
    }
}

const getOrganizadorRoutes = new GetOrganizadorRoutes();
export default getOrganizadorRoutes.router;