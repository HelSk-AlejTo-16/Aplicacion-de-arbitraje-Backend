import { Router } from 'express';
import GetUsuarioController from '../../../controllers/usuario/get/getUsuario.controller';
import { verificarTokenMiddleware,
    requireOrganizador,
requirePropiaCuentaOAdmin } from '../../../middleware/auth/auth.middleware';
class GetOrganizadorRoutes {
    public router: Router = Router();
    
    constructor() {
        this.config();
    }

    config(): void {
        // Obtener todos los organizadores con filtros
        this.router.get('/:tipo',requireOrganizador, GetUsuarioController.obtenerTodos);
        
        // Obtener organizador por ID
        this.router.get('/organizador/id/:id',requireOrganizador, GetUsuarioController.obtenerPorId);
        
        // Obtener organizador por clave de organización
        this.router.get('/:tipo/clave/:clave', requireOrganizador,GetUsuarioController.obtenerPorClaveOrganizacion);
        
        // Obtener organizador por correo
        this.router.get('/organizador/correo/:correo',requireOrganizador, GetUsuarioController.obtenerPorCorreo);
        
        // Obtener organizador por CURP
        this.router.get('/organizador/curp/:curp',requireOrganizador, GetUsuarioController.obtenerPorCURP);
        
        // Obtener organizador por INE
        this.router.get('/organizador/ine/:ine',requireOrganizador, GetUsuarioController.obtenerPorINE);
        
        // Búsqueda avanzada de organizadores
        this.router.post('/:tipo/buscar-avanzado',requireOrganizador, GetUsuarioController.buscarUsuariosAvanzado);
        //garay
    }
}

const getOrganizadorRoutes = new GetOrganizadorRoutes();
export default getOrganizadorRoutes.router;