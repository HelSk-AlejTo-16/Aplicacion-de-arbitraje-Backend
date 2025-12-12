import { Router } from "express";
import { registrarParticipante } from "../../../controllers/usuario/create/createUsuario.controller";
import { uploadDocumentosParticipante } from "../../../middleware/upload/upload.middleware";



class ParticipanteRoutes{
    public router: Router = Router();

    constructor(){
        this.config();
    }

config(): void{
//
//this.router.post('/participante')

}
}