"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JugadorEquipoController = void 0;
const jugadorEquipo_service_1 = require("../../services/jugador_equipo/jugadorEquipo.service");
class JugadorEquipoController {
    // =====================================================
    // 1. OBTENER JUGADORES DE UN EQUIPO (PAGINADO + FILTROS)
    // =====================================================
    static async obtenerJugadoresEquipo(req, res) {
        try {
            const { idEquipo } = req.params;
            const { pagina = 1, limite = 10, ordenarPor, orden, ...filtros } = req.query;
            const result = await jugadorEquipo_service_1.JugadorEquipoService.obtenerJugadoresPorEquipoPaginado(idEquipo, filtros, {
                pagina: Number(pagina),
                // limite: Number(limite),
                limite: 50,
                ordenarPor: ordenarPor,
                orden: orden
            });
            console.log(result.data);
            res.json({
                success: true,
                data: result.data,
                paginacion: result.paginacion
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener jugadores del equipo'
            });
        }
    }
    // =====================================================
    // 2. OBTENER EQUIPO ACTUAL DE UN JUGADOR
    // =====================================================
    static async obtenerEquipoJugador(req, res) {
        try {
            const { idJugador } = req.params;
            const data = await jugadorEquipo_service_1.JugadorEquipoService.obtenerEquipoActualJugador(idJugador);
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener equipo del jugador'
            });
        }
    }
    // =====================================================
    // 3. DAR DE BAJA A UN JUGADOR
    // =====================================================
    static async bajaJugador(req, res) {
        try {
            const { idEquipo, idJugador } = req.params;
            const data = await jugadorEquipo_service_1.JugadorEquipoService.bajaJugadorEquipo(idEquipo, idJugador);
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al dar de baja al jugador'
            });
        }
    }
    // =====================================================
    // 4. DAR DE ALTA / EDITAR JUGADOR EN EQUIPO
    // =====================================================
    static async altaJugador(req, res) {
        try {
            const { idEquipo, idJugador } = req.params;
            const data = await jugadorEquipo_service_1.JugadorEquipoService.altaJugadorEquipo(idEquipo, idJugador, req.body);
            res.status(201).json({
                success: true,
                message: 'Jugador inscrito en el equipo exitosamente',
                data
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message || 'Error al inscribir jugador en el equipo'
            });
        }
    }
    // =====================================================
    // 5. CAMBIAR DE EQUIPO A UN JUGADOR
    // =====================================================
    static async cambiarEquipoJugador(req, res) {
        try {
            const { idJugador } = req.params;
            const { idNuevoEquipo, ...configuracion } = req.body;
            if (!idNuevoEquipo) {
                return res.status(400).json({
                    success: false,
                    message: 'Se requiere el ID del nuevo equipo'
                });
            }
            const data = await jugadorEquipo_service_1.JugadorEquipoService.cambiarEquipoJugador(idJugador, idNuevoEquipo, configuracion);
            res.json({
                success: true,
                message: 'Jugador transferido exitosamente',
                data
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message || 'Error al transferir jugador'
            });
        }
    }
    // =====================================================
    // 6. CAMBIAR NÚMERO DE CAMISETA
    // =====================================================
    static async cambiarNumeroCamiseta(req, res) {
        try {
            const { idEquipo, idJugador } = req.params;
            const { numero } = req.body;
            if (!numero || typeof numero !== 'number') {
                return res.status(400).json({
                    success: false,
                    message: 'Se requiere un número de camiseta válido'
                });
            }
            const data = await jugadorEquipo_service_1.JugadorEquipoService.cambiarNumeroCamiseta(idEquipo, idJugador, numero);
            res.json({
                success: true,
                message: 'Número de camiseta cambiado exitosamente',
                data
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message || 'Error al cambiar número de camiseta'
            });
        }
    }
    // =====================================================
    // 7. OBTENER NÚMEROS DISPONIBLES
    // =====================================================
    static async numerosDisponibles(req, res) {
        try {
            const { idEquipo } = req.params;
            const data = await jugadorEquipo_service_1.JugadorEquipoService.obtenerNumerosDisponibles(idEquipo);
            res.json({
                success: true,
                data,
                total: data.length
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener números disponibles'
            });
        }
    }
    // =====================================================
    // 8. RETIRAR NÚMERO DE CAMISETA
    // =====================================================
    static async retirarNumero(req, res) {
        try {
            const { idEquipo } = req.params;
            const { numero } = req.body;
            if (!numero || typeof numero !== 'number') {
                return res.status(400).json({
                    success: false,
                    message: 'Se requiere un número de camiseta válido'
                });
            }
            const data = await jugadorEquipo_service_1.JugadorEquipoService.retirarNumero(idEquipo, numero);
            res.json({
                success: true,
                message: `Número ${numero} retirado exitosamente`,
                data
            });
        }
        catch (error) {
            res.status(400).json({
                success: false,
                message: error.message || 'Error al retirar número de camiseta'
            });
        }
    }
    // =====================================================
    // EDITAR JUGADOR EN EQUIPO
    // =====================================================
    static async editarJugadorEquipo(req, res) {
        try {
            const { id } = req.params;
            const payload = req.body;
            if (!id) {
                return res.status(400).json({
                    success: false,
                    message: 'Se requiere el ID de la relación jugador-equipo'
                });
            }
            const data = await jugadorEquipo_service_1.JugadorEquipoService.editarJugadorEquipo(id, payload);
            res.json({
                success: true,
                message: 'Jugador actualizado exitosamente',
                data
            });
        }
        catch (error) {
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
    static async obtenerJugadorEquipoPorId(req, res) {
        try {
            const { id } = req.params;
            if (!id) {
                return res.status(400).json({
                    success: false,
                    message: 'Se requiere el ID de la relación jugador-equipo'
                });
            }
            const data = await jugadorEquipo_service_1.JugadorEquipoService.obtenerJugadorEquipoPorId(id);
            res.json({
                success: true,
                data
            });
        }
        catch (error) {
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
exports.JugadorEquipoController = JugadorEquipoController;
