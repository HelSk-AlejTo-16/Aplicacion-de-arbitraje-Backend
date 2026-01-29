import { Router } from "express";
import { PartidoController } from "../../controllers/partidos/partidos.controller";

class PartidoRoutes{
    public router: Router = Router();

    constructor(){
        this.config();
    }

    config():void {
        this.router.get('/:id',PartidoController.obtenerPartido);

        this.router.get('/:id/estado',PartidoController.obtenerEstado);

        this.router.get('/:id/puede-iniciar',PartidoController.puedeIniciar);

        this.router.get('/:id/puede-terminar',PartidoController.puedeFinalizar)

        this.router.post('/:id/iniciar',PartidoController.iniciarPartido);

        this.router.post('/:id/finalizar',PartidoController.finalizarPartido);
        


    }
}
const partidoRoutes = new PartidoRoutes();
export default partidoRoutes.router;