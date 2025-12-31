import { Request, Response } from 'express';
import LigaCreateService from '../../services/ligas/create/createLigas.service';
import getLigasService from '../../services/ligas/get/getLigas.service';
import updateLigasService from '../../services/ligas/update/updateLigas.service';
import Liga from '../../models/BD/Liga';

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
            console.log(error.message);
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
    static async agregarEquipos(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { equipos } = req.body; // Array de clave_organizacion

            if (!Array.isArray(equipos) || equipos.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Debe proporcionar un array de claves de equipos (clave_organizacion)",
                    data: null
                });
            }

            const data = await updateLigasService.agregarEquipos(id, equipos);

            res.json({
                success: true,
                message: `${data.equipos_agregados} equipo(s) agregado(s) correctamente`,
                data: data.liga,
                equipos_no_encontrados: data.equipos_no_encontrados.length > 0
                    ? data.equipos_no_encontrados
                    : undefined
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    // DELETE: Eliminar un equipo de una liga
    static async eliminarEquipo(req: Request, res: Response) {
        try {
            const { id, claveEquipo } = req.params;
            const data = await updateLigasService.eliminarEquipo(id, claveEquipo);

            res.json({
                success: true,
                message: "Equipo eliminado de la liga correctamente",
                data
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    static async eliminarEquipoArray(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { equipos } = req.body;

            for (const equipo of equipos) {
                await updateLigasService.eliminarEquipo(id, equipo);
            }
            const data = await getLigasService.obtenerDetalleLiga(id);

            res.json({
                success: true,
                message: "Equipo eliminado de la liga correctamente",
                data: data
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    // GET: Obtener equipos inscritos en una liga
    static async obtenerEquiposInscritos(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const data = await updateLigasService.obtenerEquiposInscritos(id);

            res.json({
                success: true,
                message: "Equipos obtenidos correctamente",
                data
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    static async debugLiga(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const liga = await Liga.findById(id).lean();

            res.json({
                success: true,
                data: {
                    _id: liga?._id,
                    nombre_liga: liga?.nombre_liga,
                    equipos_inscritos: liga?.equipos_inscritos,
                    equipos_type: typeof liga?.equipos_inscritos,
                    equipos_length: liga?.equipos_inscritos?.length,
                    equipos_is_array: Array.isArray(liga?.equipos_inscritos)
                }
            });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}