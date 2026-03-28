// routes/partidos/partido.routes.ts

import { Router } from "express";
import { PartidoController } from "../../controllers/partidos/partidos.controller";
import { GetPartidosController } from "../../controllers/ligas/partidoController";
import { EventosPartidoController } from "../../controllers/eventoPartido/eventoPartido.controller";
import { FaltasTarjetasController } from "../../controllers/faltatarjetas/faltatarjetas.controller";
import { EventosCompletosController } from "../../controllers/eventoPartido/eventoCompleto.controller";
import { IncidentesController } from "../../controllers/incidentes/incidentes.controller";
import { EventosPartidoService } from "../../services/eventoPartido/eventoPartido.service";

class PartidoRoutes {
    public router: Router = Router();

    constructor() {
        this.config();
    }

    config(): void {
        // ============================================
        // RUTAS DE CATÁLOGOS (DEBEN IR PRIMERO)
        // ============================================
        this.router.get('/catalogo/faltas', FaltasTarjetasController.obtenerCatalogoFaltas);
        this.router.get('/catalogo/incidentes', IncidentesController.obtenerCatalogoIncidentes);
        this.router.get('/catalogo/tarjetas', FaltasTarjetasController.obtenerCatalogoTarjetas);

        // ============================================
        // RUTAS DE CONSULTA GENERAL (ANTES DE :id)
        // ============================================
        this.router.get('/', GetPartidosController.getAllPartidos);
        this.router.get('/liga/:idLiga', GetPartidosController.getPartidosByIdLiga);
        this.router.get('/arbitro/:idUsuario', GetPartidosController.getPartidosByIdArbitro);
        this.router.get('/jornada/:idJornada', GetPartidosController.getPartidosByIdJornada);
        this.router.get('/jornada/:idJornada/categoria/:idCategoria',
            GetPartidosController.getPartidosByIdJornadaYCategoria);
        this.router.get('/equipo/:idEquipo', GetPartidosController.getPartidosByEquipo);
        this.router.get('/ligas/:id/tabla', EventosCompletosController.obtenerTablaPosiciones);

        // ============================================
        // RUTAS ESPECÍFICAS POR PARTIDO (:id)
        // ============================================
        this.router.get('/:id', PartidoController.obtenerPartido);
        this.router.get('/:id/estado', PartidoController.obtenerEstado);
        this.router.get('/:id/puede-iniciar', PartidoController.puedeIniciar);
        this.router.get('/:id/puede-terminar', PartidoController.puedeFinalizar);

        // Gestión del partido
        this.router.post('/:id/iniciar', PartidoController.iniciarPartido);
        this.router.post('/:id/finalizar', PartidoController.finalizarPartido);

        // ============================================
        // RUTAS DE EVENTOS - GOLES
        // ============================================
        this.router.get('/:id/goles', EventosPartidoController.obtenerGoles);
        this.router.post('/:id/gol', EventosPartidoController.registrarGol);
        this.router.post('/:id/gol/anular', EventosPartidoController.anularGol);

        // ============================================
        // RUTAS DE EVENTOS - INTEGRANTES
        // ============================================
        this.router.get('/:id/integrantes', EventosPartidoController.obtenerIntegrantes);

        // ============================================
        // RUTAS DE EVENTOS - FALTAS Y TARJETAS
        // ============================================
        this.router.get('/:id/faltas', FaltasTarjetasController.obtenerFaltas);
        this.router.post('/:id/falta', FaltasTarjetasController.registrarFalta);
        this.router.get('/:id/tarjetas', FaltasTarjetasController.obtenerTarjetas);
        this.router.post('/:id/tarjeta', FaltasTarjetasController.registrarTarjetaDirecta);

        // ============================================
        // RUTAS DE INCIDENTES DISCIPLINARIOS
        // ============================================
        this.router.get('/:id/incidentes', IncidentesController.obtenerIncidentes);
        this.router.post('/:id/incidente', IncidentesController.registrarIncidente);

        // ============================================
        // RUTAS DE EVENTOS COMPLETOS - CAMBIOS
        // ============================================
        this.router.post('/:id/cambio', EventosCompletosController.registrarCambio);

        // ============================================
        // RUTAS DE EVENTOS COMPLETOS - LESIONES
        // ============================================
        this.router.post('/:id/lesion', EventosCompletosController.registrarLesion);

        // ============================================
        // RUTAS DE EVENTOS COMPLETOS - CONDUCTA ENTRENADOR
        // ============================================
        this.router.post('/:id/conducta-entrenador', EventosCompletosController.registrarConductaEntrenador);

        // ============================================
        // RUTAS DE EVENTOS COMPLETOS - TIEMPO EXTRA
        // ============================================
        this.router.post('/:id/tiempo-extra', EventosCompletosController.registrarTiempoExtra);

        // ============================================
        // RUTAS DE EVENTOS COMPLETOS - INCIDENCIAS GENERALES
        // ============================================
        this.router.post('/:id/incidencia', EventosCompletosController.registrarIncidencia);

        // ============================================
        // RUTAS DE EVENTOS COMPLETOS - OBTENER TODOS
        // ============================================
        this.router.get('/:id/eventos', EventosCompletosController.obtenerEventos);

        // ============================================
        // RUTAS DE ESTADÍSTICAS
        // ============================================
        this.router.post('/:id/actualizar-estadisticas', EventosCompletosController.actualizarEstadisticas);

        // ============================================
        // RUTAS DE EVENTOS - LESIONES
        // ============================================

        this.router.post(':id/eventos/lesion',EventosPartidoController.registrarLesion);

        // ============================================
        // RUTAS DE EDICIÓN Y ELIMINACIÓN DE EVENTOS
        // ============================================
        this.router.patch('/:id/evento/:indexEvento/minuto', EventosCompletosController.actualizarMinutoEvento);
        this.router.delete('/:id/evento/:indexEvento/:idArbitro', EventosCompletosController.eliminarEvento);

    }
}

const partidoRoutes = new PartidoRoutes();
export default partidoRoutes.router;