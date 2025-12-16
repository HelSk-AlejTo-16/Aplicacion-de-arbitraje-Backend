"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.obtenerPorCURP = exports.obtenerPorCorreo = exports.obtenerPorId = exports.obtenerTodosLosOrganizadores = exports.obtenerPorClaveOrganizacionPaginado = void 0;
const obtenerOrganizador_service_1 = require("../../../services/usuario/organizador/obtenerOrganizador.service");
const obtenerPorClaveOrganizacionPaginado = async (req, res) => {
    try {
        const { clave_organizacion: clave } = req.params;
        // 1. Paginación y Ordenamiento
        const pagina = parseInt(req.query.pagina) || 1;
        const limite = parseInt(req.query.limite) || 20;
        const ordenarPor = req.query.ordenarPor || 'nombre';
        const orden = req.query.orden || 'asc';
        // 2. Filtros (Limpios para Organizador)
        const filtros = {};
        if (req.query.estado) {
            filtros.estado = req.query.estado;
        }
        // Filtro para buscar por texto (Nombre, RFC, Org, etc.)
        if (req.query.search) {
            filtros.search = req.query.search;
        }
        // Filtro por Giro (Opcional, si lo tienes en el frontend)
        if (req.query.giro) {
            filtros.giro = req.query.giro;
        }
        // 3. Validación de Clave (Regex)
        const claveRegex = /^ORG-[A-Z]{3}\d{3}-[A-Z]{3}\d{2}$/i;
        // Nota: Si la clave del organizador tiene otro formato, ajusta este Regex
        if (!claveRegex.test(clave)) {
            res.status(400).json({
                success: false,
                message: 'Formato de clave de organización inválido',
                ejemplo: 'ORG-ABC123-XYZ99'
            });
            return;
        }
        // 4. Llamada al Servicio
        const resultado = await obtenerOrganizador_service_1.GetOrganizadorService.obtenerPorClaveOrganizacionPaginado(clave, filtros, {
            pagina,
            limite,
            ordenarPor,
            orden: orden
        });
        // 5. Headers y Respuesta
        res.setHeader('X-Total-Count', resultado.paginacion.total_items.toString());
        res.setHeader('X-Total-Pages', resultado.paginacion.total_paginas.toString());
        res.status(200).json({
            success: true,
            message: 'Organizadores obtenidos exitosamente',
            data: resultado.data, // Usamos nombres genéricos o 'organizadores'
            pagination: resultado.paginacion
        });
    }
    catch (error) {
        console.error('Error al obtener organizadores paginados:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerPorClaveOrganizacionPaginado = obtenerPorClaveOrganizacionPaginado;
const obtenerTodosLosOrganizadores = async (req, res) => {
    try {
        const organizadores = await obtenerOrganizador_service_1.GetOrganizadorService.obtenerTodosLosOrganizadores();
        res.status(200).json({
            success: true,
            message: 'organizadores obtenidos exitosamente',
            data: organizadores
        });
    }
    catch (error) {
        console.error('Error al obtener organizadores:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerTodosLosOrganizadores = obtenerTodosLosOrganizadores;
const obtenerPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const organizadores = await obtenerOrganizador_service_1.GetOrganizadorService.obtenerPorId(id);
        res.status(200).json({
            success: true,
            message: 'organizadores obtenido exitosamente',
            data: organizadores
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
        const organizadores = await obtenerOrganizador_service_1.GetOrganizadorService.obtenerPorCorreo(correo);
        res.status(200).json({
            success: true,
            message: 'organizadores obtenido exitosamente',
            data: organizadores
        });
    }
    catch (error) {
        console.error('Error al obtener arbitro por correo:', error);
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
        const organizador = await obtenerOrganizador_service_1.GetOrganizadorService.obtenerPorCURP(curp);
        res.status(200).json({
            success: true,
            message: 'Organizador obtenido exitosamente',
            data: organizador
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
