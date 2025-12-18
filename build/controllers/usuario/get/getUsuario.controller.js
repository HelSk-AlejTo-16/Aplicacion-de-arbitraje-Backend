"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const getUsuario_service_1 = __importDefault(require("../../../services/usuario/get/getUsuario.service"));
class GetUsuarioController {
    /**
     * GET /api/usuarios/:tipo
     * Obtiene todos los usuarios de un tipo específico con paginación
     */
    async obtenerTodos(req, res) {
        try {
            const { tipo } = req.params;
            const { pagina = 1, limite = 10, estado, busqueda } = req.query;
            // Validar tipo
            const tiposValidos = ['organizador', 'participante', 'entrenador', 'arbitro', 'observador'];
            if (!tiposValidos.includes(tipo)) {
                res.status(400).json({
                    success: false,
                    message: `Tipo de usuario inválido. Tipos válidos: ${tiposValidos.join(', ')}`
                });
                return;
            }
            const resultado = await getUsuario_service_1.default.obtenerTodos(tipo, Number(pagina), Number(limite), estado, busqueda);
            res.status(200).json({
                success: true,
                data: resultado.usuarios,
                pagination: {
                    pagina_actual: resultado.pagina,
                    total_paginas: resultado.totalPaginas,
                    total_items: resultado.total,
                    limite: Number(limite),
                    tiene_siguiente: resultado.pagina < resultado.totalPaginas,
                    tiene_anterior: resultado.pagina > 1
                }
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener usuarios',
                error: error.message
            });
        }
    }
    /**
     * GET /api/usuarios/id/:id
     * Obtiene un usuario por ID
     */
    async obtenerPorId(req, res) {
        try {
            const { id } = req.params;
            const usuario = await getUsuario_service_1.default.obtenerPorId(id);
            res.status(200).json({
                success: true,
                data: usuario
            });
        }
        catch (error) {
            res.status(404).json({
                success: false,
                message: error.message
            });
        }
    }
    /**
     * GET /api/usuarios/:tipo/clave/:clave
     * Obtiene un usuario por clave de organización y tipo
     */
    async obtenerPorClaveOrganizacion(req, res) {
        try {
            const { tipo, clave } = req.params;
            // Validar tipo
            const tiposValidos = ['organizador', 'participante', 'entrenador', 'arbitro'];
            if (!tiposValidos.includes(tipo)) {
                res.status(400).json({
                    success: false,
                    message: `Tipo de usuario inválido. Tipos válidos: ${tiposValidos.join(', ')}`
                });
                return;
            }
            const usuario = await getUsuario_service_1.default.obtenerPorClaveOrganizacion(clave, tipo);
            res.status(200).json({
                success: true,
                data: usuario
            });
        }
        catch (error) {
            res.status(404).json({
                success: false,
                message: error.message
            });
        }
    }
    /**
   * GET /api/usuarios/:tipo/clave/:clave
   * Obtiene un usuario por clave de organización y tipo
   */
    async obtenerTodosPorClaveOrganizacion(req, res) {
        try {
            const { tipo, clave } = req.params;
            // Validar tipo
            const tiposValidos = ['organizador', 'participante', 'entrenador', 'arbitro'];
            if (!tiposValidos.includes(tipo)) {
                res.status(400).json({
                    success: false,
                    message: `Tipo de usuario inválido. Tipos válidos: ${tiposValidos.join(', ')}`
                });
                return;
            }
            const usuario = await getUsuario_service_1.default.obtenerTodosPorClaveYTipo(clave, tipo);
            console.log(usuario);
            res.status(200).json({
                success: true,
                data: usuario
            });
        }
        catch (error) {
            res.status(404).json({
                success: false,
                message: error.message
            });
        }
    }
    /**
     * GET /api/usuarios/buscar/:identificador
     * Obtiene un usuario por ID, clave o correo
     */
    async obtenerPorIdOClave(req, res) {
        try {
            const { identificador } = req.params;
            const usuario = await getUsuario_service_1.default.obtenerPorIdOClave(identificador);
            res.status(200).json({
                success: true,
                data: usuario
            });
        }
        catch (error) {
            res.status(404).json({
                success: false,
                message: error.message
            });
        }
    }
    /**
     * GET /api/usuarios/correo/:correo
     * Obtiene un usuario por correo electrónico
     */
    async obtenerPorCorreo(req, res) {
        try {
            const { correo } = req.params;
            const usuario = await getUsuario_service_1.default.obtenerPorCorreo(correo);
            res.status(200).json({
                success: true,
                data: usuario
            });
        }
        catch (error) {
            res.status(404).json({
                success: false,
                message: error.message
            });
        }
    }
    /**
     * GET /api/usuarios/curp/:curp
     * Obtiene un usuario por CURP
     */
    async obtenerPorCURP(req, res) {
        try {
            const { curp } = req.params;
            const usuario = await getUsuario_service_1.default.obtenerPorCURP(curp);
            res.status(200).json({
                success: true,
                data: usuario
            });
        }
        catch (error) {
            res.status(404).json({
                success: false,
                message: error.message
            });
        }
    }
    /**
     * GET /api/usuarios/organizador/ine/:ine
     * Obtiene un organizador por INE
     */
    async obtenerPorINE(req, res) {
        try {
            const { ine } = req.params;
            const usuario = await getUsuario_service_1.default.obtenerPorINE(ine);
            res.status(200).json({
                success: true,
                data: usuario
            });
        }
        catch (error) {
            res.status(404).json({
                success: false,
                message: error.message
            });
        }
    }
    /**
     * GET /api/usuarios/estadisticas
     * Obtiene estadísticas generales de usuarios
     */
    async obtenerEstadisticas(req, res) {
        try {
            const estadisticas = await getUsuario_service_1.default.obtenerEstadisticas();
            res.status(200).json({
                success: true,
                data: estadisticas
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener estadísticas',
                error: error.message
            });
        }
    }
    /**
     * GET /api/usuarios/estadisticas/detalladas
     * Obtiene estadísticas detalladas de usuarios
     */
    async obtenerEstadisticasDetalladas(req, res) {
        try {
            const estadisticas = await getUsuario_service_1.default.obtenerEstadisticasDetalladas();
            res.status(200).json({
                success: true,
                data: estadisticas
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener estadísticas detalladas',
                error: error.message
            });
        }
    }
    /**
     * POST /api/usuarios/:tipo/buscar-avanzado
     * Búsqueda avanzada de usuarios por tipo
     */
    async buscarUsuariosAvanzado(req, res) {
        try {
            const { tipo } = req.params;
            const criterios = req.body;
            // Validar tipo
            const tiposValidos = ['organizador', 'participante', 'entrenador', 'arbitro'];
            if (!tiposValidos.includes(tipo)) {
                res.status(400).json({
                    success: false,
                    message: `Tipo de usuario inválido. Tipos válidos: ${tiposValidos.join(', ')}`
                });
                return;
            }
            const usuarios = await getUsuario_service_1.default.buscarUsuariosAvanzado(tipo, criterios);
            res.status(200).json({
                success: true,
                data: usuarios,
                total: usuarios.length
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error en la búsqueda avanzada',
                error: error.message
            });
        }
    }
}
exports.default = new GetUsuarioController();
