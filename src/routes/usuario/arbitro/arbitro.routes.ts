
import { Router } from 'express';
import { actualizarArbitro } from '../../../controllers/usuario/Arbitro/actualizarArbitro.controller';
import { verificarTokenMiddleware,
    } from '../../../middleware/auth/auth.middleware';
import { registrarArbitro } from '../../../controllers/usuario/create/createUsuario.controller';

import {
    obtenerPorId,
    obtenerTodosLosArbitros,
    obtenerPorCorreo,
    obtenerPorCURP,
    obtenerPorClaveOrganizacionPaginado,




} from '../../../controllers/usuario/Arbitro/obtenerArbitro.controller';

class ArbitroRoutes {
    public router: Router = Router();

    constructor() {
        this.config();

    }
    config(): void {

        // Actualizar arbitro existente (por ID)
        this.router.put('/arbitros/:id', actualizarArbitro);


        //Rutas Get
        this.router.get('/arbitros', obtenerTodosLosArbitros);
        this.router.get('/arbitros/:id', obtenerPorId);
        // this.router.post('/arbitros/registrar', registrarArbitro);
        this.router.get('/arbitros/clave/:clave_organizacion/paginado', obtenerPorClaveOrganizacionPaginado);
        this.router.get('/arbitros/verificar-correo/:correo', obtenerPorCorreo);
        this.router.get('/arbitros/verificar-curp/:curp', obtenerPorCURP);
    }
}
const arbitroRoutes = new ArbitroRoutes();
export default arbitroRoutes.router;