// import { Router } from 'express';
// import GetUsuarioController from '../../../controllers/usuario/get/getUsuario.controller';

// class UsuarioRoutes {
//     public router: Router = Router();
    
//     constructor() {
//         this.config();
//     }

//     config(): void {
//         // Obtener usuario por identificador flexible (ID, clave, correo)
//         this.router.get('/usuarios/buscar/:identificador', GetUsuarioController.obtenerPorIdOClave);
        
//         // Obtener estadísticas generales de todos los usuarios
//         this.router.get('/usuarios/estadisticas', GetUsuarioController.obtenerEstadisticas);
        
//         // Obtener estadísticas detalladas de todos los usuarios
//         this.router.get('/usuarios/estadisticas/detalladas', GetUsuarioController.obtenerEstadisticasDetalladas);
//     }
// }

// const usuarioRoutes = new UsuarioRoutes();
// export default usuarioRoutes.router;