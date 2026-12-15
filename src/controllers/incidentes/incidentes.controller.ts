import { Request, Response } from 'express';
import { IncidentesService } from '../../services/eventoPartido/incidentes.service';

export class IncidentesController {

  // ============================================
  // POST /api/partidos/:id/incidente
  // Body: minuto, equipo, persona, codigo_incidente, descripcion?
  // Genera automáticamente una Sancion
  // ============================================

  static async registrarIncidente(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { minuto, equipo, persona, codigo_incidente, descripcion } = req.body;
      const id_arbitro = (req as any).user?.id || req.body.id_arbitro;

      if (!id_arbitro) {
        return res.status(401).json({ success: false, message: 'No autorizado', errors: ['No se encontró ID de árbitro'] });
      }

      if (minuto === undefined || minuto === null) {
        return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['El minuto es requerido'] });
      }

      if (!equipo || !['local', 'visitante'].includes(equipo)) {
        return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['El equipo debe ser "local" o "visitante"'] });
      }

      if (!persona?.id || !persona?.nombre || !persona?.tipo) {
        return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['Los datos de la persona son requeridos (id, nombre, tipo)'] });
      }

      if (!['jugador', 'entrenador'].includes(persona.tipo)) {
        return res.status(400).json({ success: false, message: 'Datos inválidos', errors: ['El tipo de persona debe ser "jugador" o "entrenador"'] });
      }

      if (!codigo_incidente) {
        return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['El codigo_incidente es requerido'] });
      }

      const resultado = await IncidentesService.registrarIncidente({
        id_partido: id,
        id_arbitro,
        minuto,
        equipo,
        persona,
        codigo_incidente,
        descripcion
      });

      return res.status(resultado.success ? 200 : 400).json(resultado);

    } catch (error: any) {
      console.error('Error en registrarIncidente:', error);
      return res.status(500).json({ success: false, message: 'Error interno del servidor', errors: [error.message] });
    }
  }

  // ============================================
  // GET /api/partidos/:id/incidentes
  // ============================================

  static async obtenerIncidentes(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const resultado = await IncidentesService.obtenerIncidentes(id);
      return res.status(resultado.success ? 200 : 400).json(resultado);
    } catch (error: any) {
      console.error('Error en obtenerIncidentes:', error);
      return res.status(500).json({ success: false, message: 'Error interno del servidor', errors: [error.message] });
    }
  }

  // ============================================
  // GET /api/catalogos/incidentes
  // Query param opcional: aplica_a = 'jugador' | 'entrenador'
  // ============================================

  static async obtenerCatalogoIncidentes(req: Request, res: Response) {
    try {
      const { aplica_a } = req.query;

      if (aplica_a && !['jugador', 'entrenador'].includes(aplica_a as string)) {
        return res.status(400).json({ success: false, message: 'Parámetro inválido', errors: ['aplica_a debe ser "jugador" o "entrenador"'] });
      }

      const resultado = await IncidentesService.obtenerCatalogoIncidentes(
        aplica_a as 'jugador' | 'entrenador' | undefined
      );

      return res.status(resultado.success ? 200 : 400).json(resultado);

    } catch (error: any) {
      console.error('Error en obtenerCatalogoIncidentes:', error);
      return res.status(500).json({ success: false, message: 'Error interno del servidor', errors: [error.message] });
    }
  }
}