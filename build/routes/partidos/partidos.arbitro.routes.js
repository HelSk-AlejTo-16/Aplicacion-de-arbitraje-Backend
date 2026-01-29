"use strict";
// routes/partidos/partido.routes.ts
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const partidos_controller_1 = require("../../controllers/partidos/partidos.controller");
const partidoController_1 = require("../../controllers/ligas/partidoController");
const eventoPartido_controller_1 = require("../../controllers/eventoPartido/eventoPartido.controller");
const faltatarjetas_controller_1 = require("../../controllers/faltatarjetas/faltatarjetas.controller");
const eventoCompleto_controller_1 = require("../../controllers/eventoPartido/eventoCompleto.controller");
class PartidoRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        // Rutas de gestión de partido
        this.router.get('/:id', partidos_controller_1.PartidoController.obtenerPartido);
        this.router.get('/:id/estado', partidos_controller_1.PartidoController.obtenerEstado);
        this.router.get('/:id/puede-iniciar', partidos_controller_1.PartidoController.puedeIniciar);
        this.router.get('/:id/puede-terminar', partidos_controller_1.PartidoController.puedeFinalizar);
        this.router.post('/:id/iniciar', partidos_controller_1.PartidoController.iniciarPartido);
        this.router.post('/:id/finalizar', partidos_controller_1.PartidoController.finalizarPartido);
        // Rutas de consulta
        this.router.get('/liga/:idLiga', partidoController_1.GetPartidosController.getPartidosByIdLiga);
        this.router.get('/arbitro/:idUsuario', partidoController_1.GetPartidosController.getPartidosByIdArbitro);
        this.router.get('/jornada/:idJornada', partidoController_1.GetPartidosController.getPartidosByIdJornada);
        this.router.get('/jornada/:idJornada/categoria/:idCategoria', partidoController_1.GetPartidosController.getPartidosByIdJornadaYCategoria);
        this.router.get('/', partidoController_1.GetPartidosController.getAllPartidos);
        this.router.get('/equipo/:idEquipo', partidoController_1.GetPartidosController.getPartidosByEquipo);
        this.router.get('/:id', partidos_controller_1.PartidoController.obtenerPartido);
        this.router.get('/:id/goles', eventoPartido_controller_1.EventosPartidoController.obtenerGoles);
        this.router.get('/:id/integrantes', eventoPartido_controller_1.EventosPartidoController.obtenerIntegrantes);
        this.router.post('/:id/gol', eventoPartido_controller_1.EventosPartidoController.registrarGol);
        this.router.post('/:id/gol/anular', eventoPartido_controller_1.EventosPartidoController.anularGol);
        this.router.get('/:id/faltas', faltatarjetas_controller_1.FaltasTarjetasController.obtenerFaltas);
        this.router.post('/:id/falta', faltatarjetas_controller_1.FaltasTarjetasController.registrarFalta);
        this.router.get('/:id/tarjetas', faltatarjetas_controller_1.FaltasTarjetasController.obtenerTarjetas);
        this.router.post('/:id/tarjeta', faltatarjetas_controller_1.FaltasTarjetasController.registrarTarjeta);
        // ============================================
        // RUTAS DE EVENTOS - CAMBIOS
        // ============================================
        this.router.post('/:id/cambio', eventoCompleto_controller_1.EventosCompletosController.registrarCambio);
        // ============================================
        // RUTAS DE EVENTOS - LESIONES
        // ============================================
        this.router.post('/:id/lesion', eventoCompleto_controller_1.EventosCompletosController.registrarLesion);
        // ============================================
        // RUTAS DE EVENTOS - CONDUCTA ENTRENADOR
        // ============================================
        this.router.post('/:id/conducta-entrenador', eventoCompleto_controller_1.EventosCompletosController.registrarConductaEntrenador);
        // ============================================
        // RUTAS DE EVENTOS - TIEMPO EXTRA
        // ============================================
        this.router.post('/:id/tiempo-extra', eventoCompleto_controller_1.EventosCompletosController.registrarTiempoExtra);
        // ============================================
        // RUTAS DE EVENTOS - INCIDENCIAS GENERALES
        // ============================================
        this.router.post('/:id/incidencia', eventoCompleto_controller_1.EventosCompletosController.registrarIncidencia);
        // ============================================
        // RUTAS DE EVENTOS - OBTENER TODOS
        // ============================================
        this.router.get('/:id/eventos', eventoCompleto_controller_1.EventosCompletosController.obtenerEventos);
        // ============================================
        // RUTAS DE ESTADÍSTICAS
        // ============================================
        this.router.post('/:id/actualizar-estadisticas', eventoCompleto_controller_1.EventosCompletosController.actualizarEstadisticas);
    }
}
const partidoRoutes = new PartidoRoutes();
exports.default = partidoRoutes.router;
