import { Request, Response } from 'express';
import { JugadorEquipoService } from '../../services/jugador_equipo/jugadorEquipo.service';

export class JugadorEquipoController {

  // =====================================================
  // 1. OBTENER JUGADORES DE UN EQUIPO (PAGINADO + FILTROS)
  // =====================================================
  static async obtenerJugadoresEquipo(req: Request, res: Response) {
    try {
      const { idEquipo } = req.params;
      const { pagina = 1, limite = 10, ordenarPor, orden, ...filtros } = req.query;

      const result = await JugadorEquipoService.obtenerJugadoresPorEquipoPaginado(
        idEquipo,
        filtros as any,
        {
          pagina: Number(pagina),
          // limite: Number(limite),
          limite: 50,
          ordenarPor: ordenarPor as string,
          orden: orden as any
        }
      );
      console.log(result.data);

      res.json({
        success: true,
        data: result.data,
        paginacion: result.paginacion
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Error al obtener jugadores del equipo'
      });
    }
  }

  // =====================================================
  // 2. OBTENER EQUIPO ACTUAL DE UN JUGADOR
  // =====================================================
  static async obtenerEquipoJugador(req: Request, res: Response) {
    try {
      const { idJugador } = req.params;
      const data = await JugadorEquipoService.obtenerEquipoActualJugador(idJugador);

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'El jugador no pertenece a ningún equipo activo'
        });
      }

      res.json({
        success: true,
        data
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Error al obtener equipo del jugador'
      });
    }
  }

  // =====================================================
  // 3. DAR DE BAJA A UN JUGADOR
  // =====================================================
  static async bajaJugador(req: Request, res: Response) {
    try {
      const { idEquipo, idJugador } = req.params;
      const data = await JugadorEquipoService.bajaJugadorEquipo(idEquipo, idJugador);

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Jugador no encontrado en el equipo o ya está inactivo'
        });
      }

      res.json({
        success: true,
        message: 'Jugador dado de baja exitosamente',
        data
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Error al dar de baja al jugador'
      });
    }
  }

  // =====================================================
  // 4. DAR DE ALTA / EDITAR JUGADOR EN EQUIPO
  // =====================================================
  static async altaJugador(req: Request, res: Response) {
    try {
      const { idEquipo, idJugador } = req.params;
      const data = await JugadorEquipoService.altaJugadorEquipo(
        idEquipo,
        idJugador,
        req.body
      );

      res.status(201).json({
        success: true,
        message: 'Jugador inscrito en el equipo exitosamente',
        data
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Error al inscribir jugador en el equipo'
      });
    }
  }

  // =====================================================
  // 5. CAMBIAR DE EQUIPO A UN JUGADOR
  // =====================================================
  static async cambiarEquipoJugador(req: Request, res: Response) {
    try {
      const { idJugador } = req.params;
      const { idNuevoEquipo, ...configuracion } = req.body;

      if (!idNuevoEquipo) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere el ID del nuevo equipo'
        });
      }

      const data = await JugadorEquipoService.cambiarEquipoJugador(
        idJugador,
        idNuevoEquipo,
        configuracion
      );

      res.json({
        success: true,
        message: 'Jugador transferido exitosamente',
        data
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Error al transferir jugador'
      });
    }
  }

  // =====================================================
  // 6. CAMBIAR NÚMERO DE CAMISETA
  // =====================================================
  static async cambiarNumeroCamiseta(req: Request, res: Response) {
    try {
      const { idEquipo, idJugador } = req.params;
      const { numero } = req.body;

      if (!numero || typeof numero !== 'number') {
        return res.status(400).json({
          success: false,
          message: 'Se requiere un número de camiseta válido'
        });
      }

      const data = await JugadorEquipoService.cambiarNumeroCamiseta(
        idEquipo,
        idJugador,
        numero
      );

      res.json({
        success: true,
        message: 'Número de camiseta cambiado exitosamente',
        data
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Error al cambiar número de camiseta'
      });
    }
  }

  // =====================================================
  // 7. OBTENER NÚMEROS DISPONIBLES
  // =====================================================
  static async numerosDisponibles(req: Request, res: Response) {
    try {
      const { idEquipo } = req.params;
      const data = await JugadorEquipoService.obtenerNumerosDisponibles(idEquipo);

      res.json({
        success: true,
        data,
        total: data.length
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Error al obtener números disponibles'
      });
    }
  }

  // =====================================================
  // 8. RETIRAR NÚMERO DE CAMISETA
  // =====================================================
  static async retirarNumero(req: Request, res: Response) {
    try {
      const { idEquipo } = req.params;
      const { numero } = req.body;

      if (!numero || typeof numero !== 'number') {
        return res.status(400).json({
          success: false,
          message: 'Se requiere un número de camiseta válido'
        });
      }

      const data = await JugadorEquipoService.retirarNumero(idEquipo, numero);

      res.json({
        success: true,
        message: `Número ${numero} retirado exitosamente`,
        data
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        message: error.message || 'Error al retirar número de camiseta'
      });
    }
  }

  // =====================================================
  // EDITAR JUGADOR EN EQUIPO
  // =====================================================
  static async editarJugadorEquipo(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const payload = req.body;
      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere el ID de la relación jugador-equipo'
        });
      }

      const data = await JugadorEquipoService.editarJugadorEquipo(id, payload);

      res.json({
        success: true,
        message: 'Jugador actualizado exitosamente',
        data
      });
    } catch (error: any) {
      console.log(error.message);
      res.status(500).json({
        success: false,
        message: error.message || 'Error al editar jugador'
      });
    }
  }

  // =====================================================
  // OBTENER JUGADOR-EQUIPO POR ID
  // =====================================================
  static async obtenerJugadorEquipoPorId(req: Request, res: Response) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere el ID de la relación jugador-equipo'
        });
      }

      const data = await JugadorEquipoService.obtenerJugadorEquipoPorId(id);

      res.json({
        success: true,
        data
      });
    } catch (error: any) {
      if (error.message.includes('no encontrada')) {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }
      res.status(500).json({
        success: false,
        message: error.message || 'Error al obtener relación jugador-equipo'
      });
    }
  }
}