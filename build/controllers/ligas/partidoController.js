"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetPartidosController = void 0;
const getPartidos_1 = require("../../services/ligas/partidos/getPartidos");
class GetPartidosController {
    // GET: Obtener partidos por ID de liga
    static async getPartidosByIdLiga(req, res) {
        try {
            const { idLiga } = req.params;
            if (!idLiga) {
                return res.status(400).json({
                    success: false,
                    message: "ID de liga es requerido",
                    data: null
                });
            }
            const data = await new getPartidos_1.GetPartidosServices().getPartidosByIdLiga(idLiga);
            res.json({
                success: true,
                message: "Partidos obtenidos correctamente",
                data,
                total: data.length
            });
        }
        catch (error) {
            console.error('Error en getPartidosByIdLiga:', error);
            res.status(500).json({
                success: false,
                message: error.message || "Error al obtener partidos",
                data: null
            });
        }
    }
    // GET: Obtener partidos por ID de árbitro
    static async getPartidosByIdArbitro(req, res) {
        try {
            const { idUsuario } = req.params;
            if (!idUsuario) {
                return res.status(400).json({
                    success: false,
                    message: "ID de usuario (árbitro) es requerido",
                    data: null
                });
            }
            const data = await new getPartidos_1.GetPartidosServices().getPartidosByIdArbitro(idUsuario);
            res.json({
                success: true,
                message: "Partidos obtenidos correctamente",
                data,
                total: data.length
            });
        }
        catch (error) {
            console.error('Error en getPartidosByIdArbitro:', error);
            res.status(500).json({
                success: false,
                message: error.message || "Error al obtener partidos del árbitro",
                data: null
            });
        }
    }
    // GET: Obtener partidos por ID de jornada
    static async getPartidosByIdJornada(req, res) {
        try {
            const { idJornada } = req.params;
            if (!idJornada) {
                return res.status(400).json({
                    success: false,
                    message: "ID de jornada es requerido",
                    data: null
                });
            }
            const data = await new getPartidos_1.GetPartidosServices().getPartidosByIdJornada(idJornada);
            res.json({
                success: true,
                message: "Partidos obtenidos correctamente",
                data,
                total: data.length
            });
        }
        catch (error) {
            console.error('Error en getPartidosByIdJornada:', error);
            res.status(500).json({
                success: false,
                message: error.message || "Error al obtener partidos de la jornada",
                data: null
            });
        }
    }
    // GET: Obtener partidos por ID de jornada y categoría
    static async getPartidosByIdJornadaYCategoria(req, res) {
        try {
            const { idJornada, idCategoria } = req.params;
            if (!idJornada || !idCategoria) {
                return res.status(400).json({
                    success: false,
                    message: "ID de jornada y ID de categoría son requeridos",
                    data: null
                });
            }
            const data = await new getPartidos_1.GetPartidosServices().getPartidosByIdJornadaYCategoria(idJornada, idCategoria);
            res.json({
                success: true,
                message: "Partidos obtenidos correctamente",
                data,
                total: data.length
            });
        }
        catch (error) {
            console.error('Error en getPartidosByIdJornadaYCategoria:', error);
            res.status(500).json({
                success: false,
                message: error.message || "Error al obtener partidos",
                data: null
            });
        }
    }
    // GET: Obtener todos los partidos (con opciones de filtrado)
    static async getAllPartidos(req, res) {
        try {
            const { liga, jornada, categoria, arbitro, estado } = req.query;
            let partidos = [];
            if (liga) {
                partidos = await new getPartidos_1.GetPartidosServices().getPartidosByIdLiga(liga);
            }
            else if (jornada && categoria) {
                partidos = await new getPartidos_1.GetPartidosServices().getPartidosByIdJornadaYCategoria(jornada, categoria);
            }
            else if (jornada) {
                partidos = await new getPartidos_1.GetPartidosServices().getPartidosByIdJornada(jornada);
            }
            else if (arbitro) {
                partidos = await new getPartidos_1.GetPartidosServices().getPartidosByIdArbitro(arbitro);
            }
            else {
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
            const limite = req.query.limite ? parseInt(req.query.limite) : undefined;
            const pagina = req.query.pagina ? parseInt(req.query.pagina) : undefined;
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
        }
        catch (error) {
            console.error('Error en getAllPartidos:', error);
            res.status(500).json({
                success: false,
                message: error.message || "Error al obtener partidos",
                data: null
            });
        }
    }
    // GET: Obtener partidos por equipo (filtro adicional)
    static async getPartidosByEquipo(req, res) {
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
        }
        catch (error) {
            console.error('Error en getPartidosByEquipo:', error);
            res.status(500).json({
                success: false,
                message: error.message || "Error al obtener partidos del equipo",
                data: null
            });
        }
    }
}
exports.GetPartidosController = GetPartidosController;
