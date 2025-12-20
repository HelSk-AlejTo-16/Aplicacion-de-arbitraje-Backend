"use strict";
// controllers/usuario/Participante/getParticipante.controller.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.obtenerPorCURP = exports.obtenerPorCorreo = exports.obtenerPorId = exports.obtenerTodosLosParticipantes = exports.obtenerResumenSinEquipo = exports.obtenerPorClaveOrganizacionPaginado = void 0;
const obtenerParticipante_Service_1 = require("../../../services/usuario/participante/get/obtenerParticipante.Service");
/**
 * Paginado Principal (CON NUEVOS FILTROS)
 */
const obtenerPorClaveOrganizacionPaginado = async (req, res) => {
    try {
        const clave = req.query.clave_organizacion;
        if (!clave) {
            res.status(400).json({
                success: false,
                message: 'Falta clave_organizacion en query params'
            });
            return;
        }
        // 1. Paginación y Ordenamiento
        const pagina = parseInt(req.query.pagina) || 1;
        const limite = parseInt(req.query.limite) || 20;
        const ordenarPor = req.query.ordenarPor || 'nombre';
        const orden = req.query.orden || 'asc';
        // 2. Filtros (ACTUALIZADOS)
        const filtros = {};
        if (req.query.estado) {
            filtros.estado = req.query.estado;
        }
        if (req.query.categoria) {
            filtros.categoria = req.query.categoria;
        }
        if (req.query.search) {
            filtros.search = req.query.search;
        }
        // 🆕 NUEVOS FILTROS
        if (req.query.sin_equipo === 'true') {
            filtros.sin_equipo = true;
        }
        if (req.query.equipo) {
            filtros.equipo = req.query.equipo;
        }
        if (req.query.genero) {
            const genero = req.query.genero;
            if (!['H', 'M', 'F'].includes(genero)) {
                res.status(400).json({
                    success: false,
                    message: 'Género inválido. Debe ser: H (Hombre), M (Mujer) o F (Femenino)'
                });
                return;
            }
            filtros.genero = genero;
        }
        if (req.query.edad_minima) {
            const edad = parseInt(req.query.edad_minima);
            if (isNaN(edad) || edad < 0) {
                res.status(400).json({
                    success: false,
                    message: 'edad_minima debe ser un número válido mayor o igual a 0'
                });
                return;
            }
            filtros.edad_minima = edad;
        }
        if (req.query.edad_maxima) {
            const edad = parseInt(req.query.edad_maxima);
            if (isNaN(edad) || edad < 0) {
                res.status(400).json({
                    success: false,
                    message: 'edad_maxima debe ser un número válido mayor o igual a 0'
                });
                return;
            }
            filtros.edad_maxima = edad;
        }
        // Validar rango de edad
        if (filtros.edad_minima && filtros.edad_maxima && filtros.edad_minima > filtros.edad_maxima) {
            res.status(400).json({
                success: false,
                message: 'edad_minima no puede ser mayor que edad_maxima'
            });
            return;
        }
        // 3. Llamada al Servicio
        const resultado = await obtenerParticipante_Service_1.GetParticipanteService.obtenerPorClaveOrganizacionPaginado(clave, filtros, {
            pagina,
            limite,
            ordenarPor,
            orden: orden
        });
        // 4. Headers y Respuesta
        res.setHeader('X-Total-Count', resultado.paginacion.total_items.toString());
        res.setHeader('X-Total-Pages', resultado.paginacion.total_paginas.toString());
        res.setHeader('Cache-Control', 'public, max-age=60');
        res.status(200).json({
            success: true,
            message: 'Participantes obtenidos exitosamente',
            data: resultado.data,
            pagination: resultado.paginacion
        });
    }
    catch (error) {
        console.error('Error al obtener participantes paginados:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerPorClaveOrganizacionPaginado = obtenerPorClaveOrganizacionPaginado;
/**
 * 🆕 NUEVO: Obtener resumen de participantes sin equipo por categoría
 */
const obtenerResumenSinEquipo = async (req, res) => {
    try {
        const clave = req.query.clave_organizacion;
        if (!clave) {
            res.status(400).json({
                success: false,
                message: 'La clave_organizacion es requerida'
            });
            return;
        }
        const resumen = await obtenerParticipante_Service_1.GetParticipanteService.obtenerResumenSinEquipoPorCategoria(clave);
        res.status(200).json({
            success: true,
            message: 'Resumen obtenido exitosamente',
            data: resumen,
            total_categorias: resumen.length,
            total_participantes: resumen.reduce((sum, cat) => sum + cat.total, 0)
        });
    }
    catch (error) {
        console.error('Error al obtener resumen sin equipo:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener resumen',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerResumenSinEquipo = obtenerResumenSinEquipo;
/**
 * Obtener Todos (Lista Ligera/Minimal)
 */
const obtenerTodosLosParticipantes = async (req, res) => {
    try {
        const clave = req.query.clave_organizacion;
        if (!clave) {
            res.status(400).json({
                success: false,
                message: 'La clave_organizacion es requerida'
            });
            return;
        }
        const participantes = await obtenerParticipante_Service_1.GetParticipanteService.obtenerMinimalPorClaveOrganizacion(clave);
        res.status(200).json({
            success: true,
            message: 'Lista de participantes obtenida exitosamente',
            data: participantes
        });
    }
    catch (error) {
        console.error('Error al obtener todos los participantes:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerTodosLosParticipantes = obtenerTodosLosParticipantes;
/**
 * Obtener por ID
 */
const obtenerPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const participante = await obtenerParticipante_Service_1.GetParticipanteService.obtenerPorId(id);
        res.status(200).json({
            success: true,
            message: 'Participante obtenido exitosamente',
            data: participante
        });
    }
    catch (error) {
        console.error('Error al obtener participante:', error);
        if (error.message.includes('no encontrado')) {
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }
        if (error.name === 'CastError') {
            res.status(400).json({
                success: false,
                message: 'ID de participante inválido'
            });
            return;
        }
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerPorId = obtenerPorId;
/**
 * Obtener por Correo
 */
const obtenerPorCorreo = async (req, res) => {
    try {
        const { correo } = req.params;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(correo)) {
            res.status(400).json({
                success: false,
                message: 'Formato de correo inválido'
            });
            return;
        }
        const participante = await obtenerParticipante_Service_1.GetParticipanteService.obtenerPorCorreo(correo);
        res.status(200).json({
            success: true,
            message: 'Participante obtenido exitosamente',
            data: participante
        });
    }
    catch (error) {
        console.error('Error al obtener participante por correo:', error);
        if (error.message.includes('no encontrado')) {
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerPorCorreo = obtenerPorCorreo;
/**
 * Obtener por CURP
 */
const obtenerPorCURP = async (req, res) => {
    try {
        const { curp } = req.params;
        const curpRegex = /^[A-Z]{4}\d{6}[HM][A-Z]{5}[0-9A-Z]\d$/;
        if (!curpRegex.test(curp.toUpperCase())) {
            res.status(400).json({
                success: false,
                message: 'Formato de CURP inválido'
            });
            return;
        }
        const participante = await obtenerParticipante_Service_1.GetParticipanteService.obtenerPorCURP(curp);
        res.status(200).json({
            success: true,
            message: 'Participante obtenido exitosamente',
            data: participante
        });
    }
    catch (error) {
        console.error('Error al obtener participante por CURP:', error);
        if (error.message.includes('no encontrado')) {
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerPorCURP = obtenerPorCURP;
