import { Router } from "express";
import { registrarParticipante } from "../../../controllers/usuario/create/createUsuario.controller";
import { uploadDocumentosParticipante } from "../../../middleware/upload/upload.middleware";
import { listarParticipantes, listarPorCategoria, obtenerParticipantePorId } from "../../../controllers/usuario/Participante/getParticipante.controller";
import { actualizarParticipante } from "../../../controllers/usuario/Participante/putParticipante.controller";



class ParticipanteRoutes{
    public router: Router = Router();

    constructor(){
        this.config();
    }

config(): void{
//
//this.router.post('/participante')

    // GET - Listar todos
    this.router.get('/participantes/', listarParticipantes);
    
    
    // GET - Listar por categoría
    this.router.get('/participantes/categoria/:id_categoria', listarPorCategoria);
    
    // GET - Obtener por ID (al final para que no interfiera)
    this.router.get('/participantes/:id', obtenerParticipantePorId);


    this.router.put('/participantes/:id', actualizarParticipante);
}
}
const participanteRoutes = new ParticipanteRoutes();
export default participanteRoutes.router;