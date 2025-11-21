import { obtenerPorClaveOrganizacion, obtenerPorClaveOrganizacions, obtenerPorId , obtenerPorIdEntrenador,  obtenerPorNombre, obtenerTodosLosEquipos } from '../../controllers/equipo/get/getEquipo.controller';
import { crearEquipo }from './../../controllers/equipo/create/crearEquipo.controller';
// routes/usuario.routes.ts
import { Router } from 'express';



class UsuarioRoutes {
    public router: Router = Router();
    
    constructor() {
        this.config();
    }

    config(): void {
       this.router.post('/equipo/registrar', crearEquipo);
       this.router.get('/equipo/', obtenerTodosLosEquipos);
       this.router.get('/equipo/id/:id',obtenerPorId);
       this.router.get('/equipo/clave/:clave_organizacion',obtenerPorClaveOrganizacion);
       this.router.get('/equipo/nombre/:nombre',obtenerPorNombre);
       this.router.get('/equipo/organizador/:id',obtenerPorClaveOrganizacions);
       this.router.get('/equipo/entrenador/:id',obtenerPorIdEntrenador);


}
}

const usuarioRoutes = new UsuarioRoutes();
export default usuarioRoutes.router;