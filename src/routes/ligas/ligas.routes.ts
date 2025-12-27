import {Router} from 'express';
import { LigaController } from '../../controllers/ligas/ligas.controller';


class LigaRoutes{

    public router: Router = Router();

    constructor(){
        this.config();
    }

    config():void{
        this.router.post('/registrar',LigaController.crearLiga);

        this.router.get('/organizador/:clave',LigaController.listarPorOrganizador);
        this.router.get('/:id',LigaController.detalleLiga);
        this.router.get('/',LigaController.listarTodas);




    }
}
export default new LigaRoutes().router;