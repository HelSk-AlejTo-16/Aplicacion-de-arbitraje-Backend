"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../../middleware/auth/auth.middleware");
const jugadorEquipo_controller_1 = require("../../controllers/jugadorequipo/jugadorEquipo.controller");
class JugadorEquipoRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        /**
         * ============================================
         * Jugadores de un equipo (paginado + filtros)
         * GET /equipos/:idEquipo/jugadores
         * ============================================
         */
        this.router.get('/equipos/:idEquipo/jugadores', 
        // verificarTokenMiddleware,
        jugadorEquipo_controller_1.JugadorEquipoController.obtenerJugadoresEquipo);
        /**
         * ============================================
         * Equipo actual de un jugador
         * GET /jugadores/:idJugador/equipo
         * ============================================
         */
        this.router.get('/jugadores/:idJugador/equipo', 
        // verificarTokenMiddleware,
        jugadorEquipo_controller_1.JugadorEquipoController.obtenerEquipoJugador);
        /**
         * ============================================
         * Alta / Edición de jugador en equipo
         * POST /equipos/:idEquipo/jugadores/:idJugador
         * ============================================
         */
        this.router.post('/equipos/:idEquipo/jugadores/:idJugador', 
        // verificarTokenMiddleware,
        jugadorEquipo_controller_1.JugadorEquipoController.altaJugador);
        /**
         * ============================================
         * Baja de jugador del equipo
         * DELETE /equipos/:idEquipo/jugadores/:idJugador
         * ============================================
         */
        this.router.delete('/equipos/:idEquipo/jugadores/:idJugador', auth_middleware_1.verificarTokenMiddleware, jugadorEquipo_controller_1.JugadorEquipoController.bajaJugador);
        /**
         * ============================================
         * Cambio de equipo de un jugador
         * PUT /jugadores/:idJugador/cambiar-equipo
         * ============================================
         */
        this.router.put('/jugadores/:idJugador/cambiar-equipo', auth_middleware_1.verificarTokenMiddleware, jugadorEquipo_controller_1.JugadorEquipoController.cambiarEquipoJugador);
        /**
         * ============================================
         * Cambiar número de camiseta
         * PUT /equipos/:idEquipo/jugadores/:idJugador/cambiar-numero
         * ============================================
         */
        this.router.put('/equipos/:idEquipo/jugadores/:idJugador/cambiar-numero', auth_middleware_1.verificarTokenMiddleware, jugadorEquipo_controller_1.JugadorEquipoController.cambiarNumeroCamiseta);
        /**
         * ============================================
         * Números de camiseta disponibles
         * GET /equipos/:idEquipo/numeros-disponibles
         * ============================================
         */
        this.router.get('/equipos/:idEquipo/numeros-disponibles', auth_middleware_1.verificarTokenMiddleware, jugadorEquipo_controller_1.JugadorEquipoController.numerosDisponibles);
        /**
         * ============================================
         * Retirar número de camiseta (honorífico)
         * POST /equipos/:idEquipo/retirar-numero
         * ============================================
         */
        this.router.post('/equipos/:idEquipo/retirar-numero', auth_middleware_1.verificarTokenMiddleware, jugadorEquipo_controller_1.JugadorEquipoController.retirarNumero);
        /**
         * ============================================
         * Editar jugador en equipo (incluye cambio de equipo)
         * PUT /jugadores-equipo/:id
         * ============================================
         */
        this.router.put('/:id', auth_middleware_1.verificarTokenMiddleware, jugadorEquipo_controller_1.JugadorEquipoController.editarJugadorEquipo);
        /**
         * ============================================
         * Obtener jugador-equipo por ID
         * GET /jugadores-equipo/:id
         * ============================================
         */
        this.router.get('/:id', auth_middleware_1.verificarTokenMiddleware, jugadorEquipo_controller_1.JugadorEquipoController.obtenerJugadorEquipoPorId);
    }
}
const jugadorEquipoRoutes = new JugadorEquipoRoutes();
exports.default = jugadorEquipoRoutes.router;
