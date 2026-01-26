// controllers/ligas/jornadas.controller.ts
import { Request, Response } from 'express';
import GetJornadaService  from '../../../services/ligas/jornadas/get/getJornadas.service';

export class JornadasController {
    // GET: Obtener todas las jornadas de una liga con sus partidos por categoría
    static async obtenerJornadasConPartidos(req: Request, res: Response) {
        try {
            const { idLiga } = req.params;
            
            // Validar que el idLiga sea proporcionado
            if (!idLiga) {
                return res.status(400).json({
                    success: false,
                    message: "El ID de la liga es requerido",
                    data: null
                });
            }
            
            // Llamar al servicio que realmente existe
            const data = await GetJornadaService.getJornadasConEquiposByIdLiga(idLiga);
            
            res.json({
                success: true,
                message: `Jornadas obtenidas correctamente para la liga ${idLiga}`,
                data: data
            });
        } catch (error: any) {
            console.error('Error en obtenerJornadasConPartidos:', error);
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener jornadas',
                data: null
            });
        }
    }
}