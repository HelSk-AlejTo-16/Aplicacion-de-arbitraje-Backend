// controllers/partidos/getPartidos.controller.ts
import { Request, Response } from 'express';
import { GetPartidosServices } from '../../services/ligas/partidos/getPartidos';


export class GetPartidosController {
    // GET: Obtener partidos por ID de liga
    static async getPartidosByIdLiga(req: Request, res: Response) {
        try {
            const { idLiga } = req.params;
            
            if (!idLiga) {
                return res.status(400).json({
                    success: false,
                    message: "ID de liga es requerido",
                    data: null
                });
            }

            const data = await new GetPartidosServices().getPartidosByIdLiga(idLiga);
            
            res.json({
                success: true,
                message: "Partidos obtenidos correctamente",
                data,
                total: data.length
            });
        } catch (error: any) {
            console.error('Error en getPartidosByIdLiga:', error);
            res.status(500).json({
                success: false,
                message: error.message || "Error al obtener partidos",
                data: null
            });
        }
    }

    // GET: Obtener partidos por ID de árbitro
    static async getPartidosByIdArbitro(req: Request, res: Response) {
        try {
            const { idUsuario } = req.params;
            
            if (!idUsuario) {
                return res.status(400).json({
                    success: false,
                    message: "ID de usuario (árbitro) es requerido",
                    data: null
                });
            }

            const data = await new GetPartidosServices().getPartidosByIdArbitro(idUsuario);
            
            res.json({
                success: true,
                message: "Partidos obtenidos correctamente",
                data,
                total: data.length
            });
        } catch (error: any) {
            console.error('Error en getPartidosByIdArbitro:', error);
            res.status(500).json({
                success: false,
                message: error.message || "Error al obtener partidos del árbitro",
                data: null
            });
        }
    }

    // GET: Obtener partidos por ID de jornada
    static async getPartidosByIdJornada(req: Request, res: Response) {
        try {
            const { idJornada } = req.params;
            
            if (!idJornada) {
                return res.status(400).json({
                    success: false,
                    message: "ID de jornada es requerido",
                    data: null
                });
            }

            const data = await new GetPartidosServices().getPartidosByIdJornada(idJornada);
            
            res.json({
                success: true,
                message: "Partidos obtenidos correctamente",
                data,
                total: data.length
            });
        } catch (error: any) {
            console.error('Error en getPartidosByIdJornada:', error);
            res.status(500).json({
                success: false,
                message: error.message || "Error al obtener partidos de la jornada",
                data: null
            });
        }
    }

    // GET: Obtener partidos por ID de jornada y categoría
    static async getPartidosByIdJornadaYCategoria(req: Request, res: Response) {
        try {
            const { idJornada, idCategoria } = req.params;
            
            if (!idJornada || !idCategoria) {
                return res.status(400).json({
                    success: false,
                    message: "ID de jornada y ID de categoría son requeridos",
                    data: null
                });
            }

            const data = await new GetPartidosServices().getPartidosByIdJornadaYCategoria(idJornada, idCategoria);
            
            res.json({
                success: true,
                message: "Partidos obtenidos correctamente",
                data,
                total: data.length
            });
        } catch (error: any) {
            console.error('Error en getPartidosByIdJornadaYCategoria:', error);
            res.status(500).json({
                success: false,
                message: error.message || "Error al obtener partidos",
                data: null
            });
        }
    }

    // GET: Obtener todos los partidos (con opciones de filtrado)
    static async getAllPartidos(req: Request, res: Response) {
        try {
            const { liga, jornada, categoria, arbitro, estado } = req.query;
            let partidos: any[] = [];

            if (liga) {
                partidos = await new GetPartidosServices().getPartidosByIdLiga(liga as string);
            } else if (jornada && categoria) {
                partidos = await new GetPartidosServices().getPartidosByIdJornadaYCategoria(
                    jornada as string, 
                    categoria as string
                );
            } else if (jornada) {
                partidos = await new GetPartidosServices().getPartidosByIdJornada(jornada as string);
            } else if (arbitro) {
                partidos = await new GetPartidosServices().getPartidosByIdArbitro(arbitro as string);
            } else {
                return res.status(400).json({
                    success: false,
                    message: "Se requiere al menos un parámetro de filtro (liga, jornada, categoria, arbitro)",
                    data: null
                });
            }

            // Aplicar filtro adicional por estado si se proporciona
            if (estado) {
                partidos = partidos.filter(partido => partido.estado === estado);
            }

            // Opcional: Paginación
            const limite = req.query.limite ? parseInt(req.query.limite as string) : undefined;
            const pagina = req.query.pagina ? parseInt(req.query.pagina as string) : undefined;
            
            let resultado = partidos;
            if (limite && pagina) {
                const inicio = (pagina - 1) * limite;
                const fin = inicio + limite;
                resultado = partidos.slice(inicio, fin);
            }

            res.json({
                success: true,
                message: "Partidos obtenidos correctamente",
                data: resultado,
                total: partidos.length,
                pagina: pagina || 1,
                totalPaginas: limite ? Math.ceil(partidos.length / limite) : 1
            });
        } catch (error: any) {
            console.error('Error en getAllPartidos:', error);
            res.status(500).json({
                success: false,
                message: error.message || "Error al obtener partidos",
                data: null
            });
        }
    }

    // GET: Obtener partidos por equipo (filtro adicional)
    static async getPartidosByEquipo(req: Request, res: Response) {
        try {
            const { idEquipo } = req.params;
            const { local, visitante, limite, pagina } = req.query;
            
            if (!idEquipo) {
                return res.status(400).json({
                    success: false,
                    message: "ID de equipo es requerido",
                    data: null
                });
            }

            // Este método necesitaría ser implementado en el servicio
            // Por ahora, obtendremos todos los partidos de la liga del equipo y filtrarlos
            // Necesitarías agregar este método al servicio GetPartidosServices
            
            return res.status(501).json({
                success: false,
                message: "Funcionalidad en desarrollo",
                data: null
            });
        } catch (error: any) {
            console.error('Error en getPartidosByEquipo:', error);
            res.status(500).json({
                success: false,
                message: error.message || "Error al obtener partidos del equipo",
                data: null
            });
        }
    }
}