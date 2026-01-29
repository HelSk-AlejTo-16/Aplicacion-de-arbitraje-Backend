"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LigaController = void 0;
const createLigas_service_1 = __importDefault(require("../../services/ligas/create/createLigas.service"));
const getLigas_service_1 = __importDefault(require("../../services/ligas/get/getLigas.service"));
const updateLigas_service_1 = __importDefault(require("../../services/ligas/update/updateLigas.service"));
const getComplementoLiga_service_1 = __importDefault(require("../../services/ligas/get/getComplementoLiga.service"));
const Liga_1 = __importDefault(require("../../models/BD/Liga"));
const mongoose_1 = __importDefault(require("mongoose"));
class LigaController {
    // POST: Crear liga vacía
    static async crearLiga(req, res) {
        try {
            console.log(req.body);
            const data = await createLigas_service_1.default.crearLiga(req.body);
            res.status(201).json({
                success: true,
                message: "Liga creada con éxito",
                data
            });
        }
        catch (error) {
            console.log(error.message);
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // GET: Listar ligas de un organizador
    static async listarPorOrganizador(req, res) {
        try {
            const { clave } = req.params;
            const data = await getLigas_service_1.default.obtenerLigasPorOrganizador(clave);
            res.json({
                success: true,
                message: "Ligas recuperadas",
                data
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // GET: Detalle completo de una liga
    static async detalleLiga(req, res) {
        try {
            const data = await getLigas_service_1.default.obtenerDetalleLiga(req.params.id);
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // GET: Listar ligas por estado
    static async listarPorEstado(req, res) {
        try {
            const { estado } = req.params;
            const data = await getLigas_service_1.default.obtenerLigasPorEstado(estado);
            res.json({
                success: true,
                message: `Ligas con estado '${estado}' recuperadas`,
                data
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // GET: Listar ligas por temporada
    static async listarPorTemporada(req, res) {
        try {
            const { temporada } = req.params;
            const data = await getLigas_service_1.default.obtenerLigasPorTemporada(temporada);
            res.json({
                success: true,
                message: `Ligas de temporada '${temporada}' recuperadas`,
                data
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // GET: Listar todas las ligas (con paginación opcional)
    static async listarTodas(req, res) {
        try {
            const limite = req.query.limite ? parseInt(req.query.limite) : undefined;
            const pagina = req.query.pagina ? parseInt(req.query.pagina) : undefined;
            const data = await getLigas_service_1.default.obtenerTodasLasLigas(limite, pagina);
            res.json({
                success: true,
                message: "Todas las ligas recuperadas",
                data
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    static async agregarEquipos(req, res) {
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
            const data = await updateLigas_service_1.default.agregarEquipos(id, equipos);
            res.json({
                success: true,
                message: `${data.equipos_agregados} equipo(s) agregado(s) correctamente`,
                data: data.liga,
                equipos_no_encontrados: data.equipos_no_encontrados.length > 0
                    ? data.equipos_no_encontrados
                    : undefined
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // DELETE: Eliminar un equipo de una liga
    static async eliminarEquipo(req, res) {
        try {
            const { id, claveEquipo } = req.params;
            const data = await updateLigas_service_1.default.eliminarEquipo(id, claveEquipo);
            res.json({
                success: true,
                message: "Equipo eliminado de la liga correctamente",
                data
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    static async eliminarEquipoArray(req, res) {
        try {
            const { id } = req.params;
            const { equipos } = req.body;
            for (const equipo of equipos) {
                await updateLigas_service_1.default.eliminarEquipo(id, equipo);
            }
            const data = await getLigas_service_1.default.obtenerDetalleLiga(id);
            res.json({
                success: true,
                message: "Equipo eliminado de la liga correctamente",
                data: data
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // GET: Obtener equipos inscritos en una liga
    static async obtenerEquiposInscritos(req, res) {
        try {
            const { id } = req.params;
            const data = await updateLigas_service_1.default.obtenerEquiposInscritos(id);
            res.json({
                success: true,
                message: "Equipos obtenidos correctamente",
                data
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    static async debugLiga(req, res) {
        try {
            const { id } = req.params;
            const liga = await Liga_1.default.findById(id).lean();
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
        }
        catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
    static async agregarCancha(req, res) {
        try {
            const { id } = req.params;
            const { cancha_id } = req.body; // ID de MongoDB
            if (!cancha_id || typeof cancha_id !== 'string') {
                return res.status(400).json({
                    success: false,
                    message: "Debe proporcionar el ID de la cancha",
                    data: null
                });
            }
            const data = await updateLigas_service_1.default.agregarCancha(id, cancha_id);
            res.json({
                success: true,
                message: "Cancha agregada correctamente",
                data
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // PUT: Agregar VARIAS canchas (para admin web) 💻
    static async agregarCanchas(req, res) {
        try {
            const { id } = req.params;
            const { canchas } = req.body; // Array de IDs de MongoDB
            if (!Array.isArray(canchas) || canchas.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Debe proporcionar un array de IDs de canchas",
                    data: null
                });
            }
            const data = await updateLigas_service_1.default.agregarCanchas(id, canchas);
            res.json({
                success: true,
                message: `${data.canchas_agregadas} cancha(s) agregada(s) correctamente`,
                data: data.liga,
                canchas_ya_agregadas: data.canchas_ya_agregadas,
                canchas_no_encontradas: data.canchas_no_encontradas?.length > 0
                    ? data.canchas_no_encontradas
                    : undefined
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // DELETE: Eliminar una cancha
    static async eliminarCancha(req, res) {
        try {
            const { id, canchaId } = req.params;
            const data = await updateLigas_service_1.default.eliminarCancha(id, canchaId);
            res.json({
                success: true,
                message: "Cancha eliminada de la liga correctamente",
                data
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // GET: Obtener canchas de una liga
    static async obtenerCanchasLiga(req, res) {
        try {
            const { id } = req.params;
            const data = await updateLigas_service_1.default.obtenerCanchasLiga(id);
            res.json({
                success: true,
                message: "Canchas obtenidas correctamente",
                data
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // GET: Obtener detalles completos de una liga (categorías con equipos, árbitros, canchas)
    static async detalleComplementosLiga(req, res) {
        try {
            const { id } = req.params;
            const data = await getComplementoLiga_service_1.default.obtenerDetalleComplementosLiga(id);
            console.log(data.data.categorias);
            res.json(data); // Ya incluye la estructura IRespuestaGenerada
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    static async agregarCategorias(req, res) {
        try {
            const { id } = req.params;
            const { categorias } = req.body;
            console.log(categorias);
            if (!Array.isArray(categorias) || categorias.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Debe proporcionar un array de códigos de categorías",
                    data: null
                });
            }
            const data = await updateLigas_service_1.default.agregarCategorias(id, categorias);
            res.json({
                success: true,
                message: `${data.categorias_agregadas} categoría(s) agregada(s) correctamente`,
                data: data.liga,
                codigos_agregados: data.codigos_categorias_agregadas
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    static async eliminarCategoria(req, res) {
        try {
            const { id, idCategoria } = req.params;
            // Validar que el ID sea válido
            if (!mongoose_1.default.Types.ObjectId.isValid(idCategoria)) {
                return res.status(400).json({
                    success: false,
                    message: "ID de categoría inválido",
                    data: null
                });
            }
            const data = await updateLigas_service_1.default.eliminarCategoria(id, idCategoria);
            res.json({
                success: true,
                message: "Categoría eliminada de la liga correctamente",
                data
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    static async obtenerCategoriasPermitidas(req, res) {
        try {
            const { id } = req.params;
            const data = await updateLigas_service_1.default.obtenerCategoriasPermitidas(id);
            res.json({
                success: true,
                message: "Categorías obtenidas correctamente",
                data
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    static async eliminarCategoriasArray(req, res) {
        try {
            const { id } = req.params;
            const { categorias } = req.body;
            if (!Array.isArray(categorias) || categorias.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Debe proporcionar un array de IDs de categorías",
                    data: null
                });
            }
            // Validar que todos los IDs sean válidos
            const idsInvalidos = categorias.filter(id => !mongoose_1.default.Types.ObjectId.isValid(id));
            if (idsInvalidos.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: `IDs inválidos: ${idsInvalidos.join(', ')}`,
                    data: null
                });
            }
            // Eliminar cada categoría
            for (const categoriaId of categorias) {
                await updateLigas_service_1.default.eliminarCategoria(id, categoriaId);
            }
            const ligaActualizada = await getLigas_service_1.default.obtenerDetalleLiga(id);
            res.json({
                success: true,
                message: "Categorías eliminadas de la liga correctamente",
                data: ligaActualizada
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // Añade estos métodos a tu clase LigaController
    // POST: Agregar árbitros a una liga
    static async agregarArbitros(req, res) {
        try {
            const { id } = req.params;
            const { arbitros } = req.body; // Array de clave_organizacion de árbitros
            if (!Array.isArray(arbitros) || arbitros.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Debe proporcionar un array de claves de árbitros (clave_organizacion)",
                    data: null
                });
            }
            const data = await updateLigas_service_1.default.agregarArbitros(id, arbitros);
            res.json({
                success: true,
                message: `${data.arbitros_agregados} árbitro(s) agregado(s) correctamente`,
                data: data.liga,
                arbitros_no_encontrados: data.arbitros_no_encontrados?.length > 0
                    ? data.arbitros_no_encontrados
                    : undefined,
                arbitros_ya_inscritos: data.arbitros_ya_inscritos && data.arbitros_ya_inscritos.length > 0
                    ? data.arbitros_ya_inscritos
                    : undefined
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // DELETE: Eliminar un árbitro de una liga
    static async eliminarArbitro(req, res) {
        try {
            const { id, claveArbitro } = req.params;
            const data = await updateLigas_service_1.default.eliminarArbitro(id, claveArbitro);
            res.json({
                success: true,
                message: "Árbitro eliminado de la liga correctamente",
                data
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // DELETE: Eliminar múltiples árbitros de una liga
    static async eliminarArbitrosArray(req, res) {
        try {
            const { id } = req.params;
            const { arbitros } = req.body;
            if (!Array.isArray(arbitros) || arbitros.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Debe proporcionar un array de claves de árbitros",
                    data: null
                });
            }
            for (const arbitroClave of arbitros) {
                await updateLigas_service_1.default.eliminarArbitro(id, arbitroClave);
            }
            const ligaActualizada = await getLigas_service_1.default.obtenerDetalleLiga(id);
            res.json({
                success: true,
                message: "Árbitros eliminados de la liga correctamente",
                data: ligaActualizada
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // GET: Obtener árbitros inscritos en una liga
    static async obtenerArbitrosInscritos(req, res) {
        try {
            const { id } = req.params;
            const data = await updateLigas_service_1.default.obtenerArbitrosInscritos(id);
            res.json({
                success: true,
                message: "Árbitros obtenidos correctamente",
                data
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
}
exports.LigaController = LigaController;
