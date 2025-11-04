import { Router } from "express";
import { registrarOrganizador } from "../../controllers/registerOrganizador/registerOrganizadorController";
import { actualizarOrganizador } from "../../controllers/putOrganizador/putOrganizador.controller";
import { desactivarCuenta,reactivarCuenta,eliminarPermanentemente,obtenerEstadoEliminacion } from "../../controllers/eliminateOrganizador/eliminateOrganizador.controller";

class RegisterOrganizadorRoutes{
    public router: Router = Router();
    constructor(){
        this.config();
    }

    config():void{
        this.router.post('/registerOrganizador', registrarOrganizador);
        this.router.put('/:id',actualizarOrganizador);
        //elminar (soft delete)
        this.router.delete('/:id/desactivar', desactivarCuenta);

        //reactivar
        this.router.post('/:id/reactivar',reactivarCuenta);

        //Estado de eliminación
        this.router.get('/:id/estado-eliminacion', obtenerEstadoEliminacion);

        //eliminar permanentemente (hard delete) - uso interno, no expuesto en rutas públicas
        this.router.delete('/:id/eliminar-permanentemente', eliminarPermanentemente);


    }
}
const registerOrganizadorRoutes = new RegisterOrganizadorRoutes;
export default registerOrganizadorRoutes.router;