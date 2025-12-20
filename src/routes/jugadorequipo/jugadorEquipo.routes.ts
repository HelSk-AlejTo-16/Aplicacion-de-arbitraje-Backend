import { Router } from 'express';
import { verificarTokenMiddleware } from '../../middleware/auth/auth.middleware';
import { JugadorEquipoController } from '../../controllers/jugadorequipo/jugadorEquipo.controller';


class JugadorEquipoRoutes {
  public router: Router = Router();

  constructor() {
    this.config();
  }

  config(): void {
    /**
     * ============================================
     * Jugadores de un equipo (paginado + filtros)
     * GET /equipos/:idEquipo/jugadores
     * ============================================
     */
    this.router.get(
      '/equipos/:idEquipo/jugadores',
      // verificarTokenMiddleware,
      JugadorEquipoController.obtenerJugadoresEquipo
    );

    /**
     * ============================================
     * Equipo actual de un jugador
     * GET /jugadores/:idJugador/equipo
     * ============================================
     */
    this.router.get(
      '/jugadores/:idJugador/equipo',
      // verificarTokenMiddleware,
      JugadorEquipoController.obtenerEquipoJugador
    );

    /**
     * ============================================
     * Alta / Edición de jugador en equipo
     * POST /equipos/:idEquipo/jugadores/:idJugador
     * ============================================
     */
    this.router.post(
      '/equipos/:idEquipo/jugadores/:idJugador',
      // verificarTokenMiddleware,
      JugadorEquipoController.altaJugador
    );

    /**
     * ============================================
     * Baja de jugador del equipo
     * DELETE /equipos/:idEquipo/jugadores/:idJugador
     * ============================================
     */
    this.router.delete(
      '/equipos/:idEquipo/jugadores/:idJugador',
      verificarTokenMiddleware,
      JugadorEquipoController.bajaJugador
    );

    /**
     * ============================================
     * Cambio de equipo de un jugador
     * PUT /jugadores/:idJugador/cambiar-equipo
     * ============================================
     */
    this.router.put(
      '/jugadores/:idJugador/cambiar-equipo',
      verificarTokenMiddleware,
      JugadorEquipoController.cambiarEquipoJugador
    );

    /**
     * ============================================
     * Cambiar número de camiseta
     * PUT /equipos/:idEquipo/jugadores/:idJugador/cambiar-numero
     * ============================================
     */
    this.router.put(
      '/equipos/:idEquipo/jugadores/:idJugador/cambiar-numero',
      verificarTokenMiddleware,
      JugadorEquipoController.cambiarNumeroCamiseta
    );

    /**
     * ============================================
     * Números de camiseta disponibles
     * GET /equipos/:idEquipo/numeros-disponibles
     * ============================================
     */
    this.router.get(
      '/equipos/:idEquipo/numeros-disponibles',
      verificarTokenMiddleware,
      JugadorEquipoController.numerosDisponibles
    );

    /**
     * ============================================
     * Retirar número de camiseta (honorífico)
     * POST /equipos/:idEquipo/retirar-numero
     * ============================================
     */
    this.router.post(
      '/equipos/:idEquipo/retirar-numero',
      verificarTokenMiddleware,
      JugadorEquipoController.retirarNumero
    );

    /**
     * ============================================
     * Editar jugador en equipo (incluye cambio de equipo)
     * PUT /jugadores-equipo/:id
     * ============================================
     */
    this.router.put(
      '/:id',
      verificarTokenMiddleware,
      JugadorEquipoController.editarJugadorEquipo
    );

    /**
     * ============================================
     * Obtener jugador-equipo por ID
     * GET /jugadores-equipo/:id
     * ============================================
     */
    this.router.get(
      '/:id',
      verificarTokenMiddleware,
      JugadorEquipoController.obtenerJugadorEquipoPorId
    );

  }
}

const jugadorEquipoRoutes = new JugadorEquipoRoutes();
export default jugadorEquipoRoutes.router;