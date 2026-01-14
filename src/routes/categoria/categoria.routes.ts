import { obtenerTodasCategorias,sugerirCategoria,obtenerPorId,validarParticipanteCategoria} from '../../controllers/categoria/get/getCategoria.controller';
import { verificarTokenMiddleware,
    } from '../../middleware/auth/auth.middleware';
//routes/equipo.routes.ts

import { Router } from 'express';

class CategoriaRoutes{
    public router: Router = Router();

    constructor(){
        this.config();
    }

    config():void{
// GET /api/categorias/activas
this.router.get('/activas', obtenerTodasCategorias);

// GET /api/categorias/sugerir?edad=10&genero=masculino
this.router.get('/sugerir', sugerirCategoria);

// GET /api/categorias/:id
this.router.get('/:id', obtenerPorId);

// POST /api/categorias/validar
this.router.post('/validar', validarParticipanteCategoria);

        
    }
}
const categoriaRoutes = new CategoriaRoutes();
export default categoriaRoutes.router;