"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.obtenerPorCURP = exports.obtenerPorCorreo = exports.obtenerPorId = exports.obtenerTodosLosEntrenadores = exports.obtenerPorClaveOrganizacion = exports.obtenerPorClaveOrganizacionPaginado = void 0;
const obtenerEntrenador_service_1 = require("../../../services/usuario/entrenador/obtenerEntrenador.service");
const obtenerPorClaveOrganizacionPaginado = async (req, res) => {
    try {
        const { clave_organizacion: clave } = req.params;
        // Obtener parámetros de la query
        const pagina = parseInt(req.query.pagina) || 1;
        const limite = parseInt(req.query.limite) || 20;
        const ordenarPor = req.query.ordenarPor || 'nombre';
        const orden = req.query.orden || 'asc';
        // Obtener filtros
        const filtros = {};
        if (req.query.estado) {
            filtros.estado = req.query.estado;
        }
        if (req.query.disponible !== undefined) {
            filtros.disponible = req.query.disponible === 'true';
        }
        if (req.query.valoracion_min !== undefined) {
            filtros.valoracion_min = parseFloat(req.query.valoracion_min);
        }
        if (req.query.valoracion_max !== undefined) {
            filtros.valoracion_max = parseFloat(req.query.valoracion_max);
        }
        if (req.query.experiencia_min !== undefined) {
            filtros.experiencia_min = parseInt(req.query.experiencia_min);
        }
        if (req.query.experiencia_max !== undefined) {
            filtros.experiencia_max = parseInt(req.query.experiencia_max);
        }
        if (req.query.search) {
            filtros.search = req.query.search;
        }
        // Validar clave
        const claveRegex = /^ORG-[A-Z]{3}\d{3}-[A-Z]{3}\d{2}$/i;
        if (!claveRegex.test(clave)) {
            res.status(400).json({
                success: false,
                message: 'Formato de clave de organización inválido',
                ejemplo: 'ARB-JUA001-PEG90'
            });
            return;
        }
        // Obtener datos paginados
        const resultado = await obtenerEntrenador_service_1.GetEntrenadorService.obtenerEntrenadoresPorClave(clave, filtros, {
            pagina,
            limite,
            ordenarPor,
            orden: orden
        });
        // Agregar headers para cache
        res.setHeader('Cache-Control', 'public, max-age=300'); // 5 minutos cache
        res.setHeader('X-Total-Count', resultado.paginacion.total_entrenadors.toString());
        res.setHeader('X-Total-Pages', resultado.paginacion.total_paginas.toString());
        res.status(200).json({
            success: true,
            message: 'Entrenadores obtenidos exitosamente',
            data: resultado.entrenadors,
            pagination: resultado.paginacion
        });
    }
    catch (error) {
        console.error('Error al obtener entrenadores paginados:', error);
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
exports.obtenerPorClaveOrganizacionPaginado = obtenerPorClaveOrganizacionPaginado;
// Mantener otros métodos existentes...
const obtenerPorClaveOrganizacion = async (req, res) => {
    try {
        const { clave_organizacion: clave } = req.params;
        // Validar formato básico de clave (ORG-XXX###-XXX##)
        const claveRegex = /^ORG-[A-Z]{3}\d{3}-[A-Z]{3}\d{2}$/i;
        if (!claveRegex.test(clave)) {
            res.status(400).json({
                success: false,
                message: 'Formato de clave de organización inválido',
                ejemplo: 'ORG-JUA001-PEG90'
            });
            return;
        }
        const observador = await obtenerEntrenador_service_1.GetEntrenadorService.obtenerPorClaveOrganizacion(clave);
        res.status(200).json({
            success: true,
            message: 'Observador obtenido exitosamente',
            data: observador
        });
    }
    catch (error) {
        console.error('Error al obtener organizador por clave:', error);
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
exports.obtenerPorClaveOrganizacion = obtenerPorClaveOrganizacion;
const obtenerTodosLosEntrenadores = async (req, res) => {
    try {
        const entrenadors = await obtenerEntrenador_service_1.GetEntrenadorService.obtenerTodosLosEntrenadores();
        res.status(200).json({
            success: true,
            message: 'Entrenadores obtenidos exitosamente',
            data: entrenadors
        });
    }
    catch (error) {
        console.error('Error al obtener entrenadores:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerTodosLosEntrenadores = obtenerTodosLosEntrenadores;
const obtenerPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const entrenador = await obtenerEntrenador_service_1.GetEntrenadorService.obtenerPorId(id);
        res.status(200).json({
            success: true,
            message: 'Árbitro obtenido exitosamente',
            data: entrenador
        });
    }
    catch (error) {
        console.error('Error al obtener organizador:', error);
        if (error.message.includes('no encontrado')) {
            res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }
        // Error de ObjectId inválido
        if (error.name === 'CastError') {
            res.status(400).json({
                success: false,
                message: 'ID inválido'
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
const obtenerPorCorreo = async (req, res) => {
    try {
        const { correo } = req.params;
        //     // Validar formato de correo
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(correo)) {
            res.status(400).json({
                success: false,
                message: 'Formato de correo inválido'
            });
            return;
        }
        const entrenador = await obtenerEntrenador_service_1.GetEntrenadorService.obtenerPorCorreo(correo);
        res.status(200).json({
            success: true,
            message: 'Arbitro obtenido exitosamente',
            data: entrenador
        });
    }
    catch (error) {
        console.error('Error al obtener entrenador por correo:', error);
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
// /**
//  * Verifica si existe un CURP
//  */
const obtenerPorCURP = async (req, res) => {
    try {
        const { curp } = req.params;
        // Validar formato de CURP
        const curpRegex = /^[A-Z]{4}\d{6}[HM][A-Z]{5}[0-9A-Z]\d$/;
        if (!curpRegex.test(curp.toUpperCase())) {
            res.status(400).json({
                success: false,
                message: 'Formato de CURP inválido'
            });
            return;
        }
        const entrenador = await obtenerEntrenador_service_1.GetEntrenadorService.obtenerPorCURP(curp);
        res.status(200).json({
            success: true,
            message: 'Organizador obtenido exitosamente',
            data: entrenador
        });
    }
    catch (error) {
        console.error('Error al obtener organizador por CURP:', error);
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
