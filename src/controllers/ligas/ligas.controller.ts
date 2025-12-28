import { Request, Response } from 'express';
import LigaCreateService from '../../services/ligas/create/createLigas.service';
import getLigasService from '../../services/ligas/get/getLigas.service';

export class LigaController {
    // POST: Crear liga vacía
    static async crearLiga(req: Request, res: Response) {
        try {
            console.log(req.body);
            const data = await LigaCreateService.crearLiga(req.body);
            res.status(201).json({
                success: true,
                message: "Liga creada con éxito",
                data
            });

        } catch (error: any) {
            console.log( error.message);
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // GET: Listar ligas de un organizador
    static async listarPorOrganizador(req: Request, res: Response) {
        try {
            const { clave } = req.params;
            const data = await getLigasService.obtenerLigasPorOrganizador(clave);
            res.json({
                success: true,
                message: "Ligas recuperadas",
                data
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    // GET: Detalle completo de una liga
    static async detalleLiga(req: Request, res: Response) {
        try {
            const data = await getLigasService.obtenerDetalleLiga(req.params.id);
            if (!data) {
                return res.status(404).json({
                    success: false,
                    message: "Liga no encontrada",
                    data: null
                });
            }
            res.json({
                success: true,
                message: "Detalle de liga obtenido",
                data
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    // GET: Listar ligas por estado
    static async listarPorEstado(req: Request, res: Response) {
        try {
            const { estado } = req.params;
            const data = await getLigasService.obtenerLigasPorEstado(estado as any);
            res.json({
                success: true,
                message: `Ligas con estado '${estado}' recuperadas`,
                data
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    // GET: Listar ligas por temporada
    static async listarPorTemporada(req: Request, res: Response) {
        try {
            const { temporada } = req.params;
            const data = await getLigasService.obtenerLigasPorTemporada(temporada);
            res.json({
                success: true,
                message: `Ligas de temporada '${temporada}' recuperadas`,
                data
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    // GET: Listar todas las ligas (con paginación opcional)
    static async listarTodas(req: Request, res: Response) {
        try {
            const limite = req.query.limite ? parseInt(req.query.limite as string) : undefined;
            const pagina = req.query.pagina ? parseInt(req.query.pagina as string) : undefined;

            const data = await getLigasService.obtenerTodasLasLigas(limite, pagina);
            res.json({
                success: true,
                message: "Todas las ligas recuperadas",
                data
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
}