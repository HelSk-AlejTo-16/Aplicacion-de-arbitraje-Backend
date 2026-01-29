// routes/partidos/partido.routes.ts

import { Router } from "express";
import { PartidoController } from "../../controllers/partidos/partidos.controller";
import { GetPartidosController } from "../../controllers/ligas/partidoController";
import { EventosPartidoController } from "../../controllers/eventoPartido/eventoPartido.controller";
import { FaltasTarjetasController } from "../../controllers/faltatarjetas/faltatarjetas.controller";
import { EventosCompletosController } from "../../controllers/eventoPartido/eventoCompleto.controller";

class PartidoRoutes {
    public router: Router = Router();

    constructor() {
        this.config();
    }

    config(): void {
        // Rutas de gestión de partido
        this.router.get('/:id', PartidoController.obtenerPartido);
        this.router.get('/:id/estado', PartidoController.obtenerEstado);
        this.router.get('/:id/puede-iniciar', PartidoController.puedeIniciar);
        this.router.get('/:id/puede-terminar', PartidoController.puedeFinalizar);
        this.router.post('/:id/iniciar', PartidoController.iniciarPartido);
        this.router.post('/:id/finalizar', PartidoController.finalizarPartido);

        // Rutas de consulta
        this.router.get('/liga/:idLiga', GetPartidosController.getPartidosByIdLiga);
        this.router.get('/arbitro/:idUsuario', GetPartidosController.getPartidosByIdArbitro);
        this.router.get('/jornada/:idJornada', GetPartidosController.getPartidosByIdJornada);
        this.router.get('/jornada/:idJornada/categoria/:idCategoria',
            GetPartidosController.getPartidosByIdJornadaYCategoria);
        this.router.get('/', GetPartidosController.getAllPartidos);
        this.router.get('/equipo/:idEquipo', GetPartidosController.getPartidosByEquipo);
        this.router.get('/:id', PartidoController.obtenerPartido);



        this.router.get('/:id/goles', EventosPartidoController.obtenerGoles);
        this.router.get('/:id/integrantes', EventosPartidoController.obtenerIntegrantes);
        this.router.post('/:id/gol', EventosPartidoController.registrarGol);
        this.router.post('/:id/gol/anular', EventosPartidoController.anularGol);


        this.router.get('/:id/faltas', FaltasTarjetasController.obtenerFaltas);
        this.router.post('/:id/falta', FaltasTarjetasController.registrarFalta);

        this.router.get('/:id/tarjetas', FaltasTarjetasController.obtenerTarjetas);
        this.router.post('/:id/tarjeta', FaltasTarjetasController.registrarTarjeta);



        // ============================================
        // RUTAS DE EVENTOS - CAMBIOS
        // ============================================
        this.router.post('/:id/cambio', EventosCompletosController.registrarCambio);

        // ============================================
        // RUTAS DE EVENTOS - LESIONES
        // ============================================
        this.router.post('/:id/lesion', EventosCompletosController.registrarLesion);

        // ============================================
        // RUTAS DE EVENTOS - CONDUCTA ENTRENADOR
        // ============================================
        this.router.post('/:id/conducta-entrenador', EventosCompletosController.registrarConductaEntrenador);

        // ============================================
        // RUTAS DE EVENTOS - TIEMPO EXTRA
        // ============================================
        this.router.post('/:id/tiempo-extra', EventosCompletosController.registrarTiempoExtra);

        // ============================================
        // RUTAS DE EVENTOS - INCIDENCIAS GENERALES
        // ============================================
        this.router.post('/:id/incidencia', EventosCompletosController.registrarIncidencia);

        // ============================================
        // RUTAS DE EVENTOS - OBTENER TODOS
        // ============================================
        this.router.get('/:id/eventos', EventosCompletosController.obtenerEventos);

        // ============================================
        // RUTAS DE ESTADÍSTICAS
        // ============================================
        this.router.post('/:id/actualizar-estadisticas', EventosCompletosController.actualizarEstadisticas);
    }
}

const partidoRoutes = new PartidoRoutes();
export default partidoRoutes.router;