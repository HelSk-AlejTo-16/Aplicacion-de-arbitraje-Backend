import {obtenerPorCodigo, obtenerTodasCategorias} from '../../controllers/categoria/get/getCategoria.controller';
//routes/equipo.routes.ts

import { Router } from 'express';

class CategoriaRoutes{
    public router: Router = Router();

    constructor(){
        this.config();
    }

    config():void{

        //Obtener todas las categorias.
        this.router.get('/categorias', obtenerTodasCategorias);

        //Ver categorias por clave.
        this.router.get('/categorias/:codigo', obtenerPorCodigo);
    }
}
const categoriaRoutes = new CategoriaRoutes();
export default categoriaRoutes.router;