"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.obtenerPorCURP = exports.obtenerPorCorreo = exports.obtenerPorClaveOrganizacion = exports.obtenerPorId = exports.obtenerTodosLosArbitros = void 0;
const obtenerArbitro_service_1 = require("../../../services/usuario/arbitro/obtenerArbitro.service");
/**
//  * Obtiene un organizador por ID
//  */
const obtenerTodosLosArbitros = async (req, res) => {
    try {
        const arbitros = await obtenerArbitro_service_1.GetArbitroService.obtenerTodosLosArbitros();
        res.status(200).json({
            success: true,
            message: 'Árbitros obtenidos exitosamente',
            data: arbitros
        });
    }
    catch (error) {
        console.error('Error al obtener árbitros:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
exports.obtenerTodosLosArbitros = obtenerTodosLosArbitros;
const obtenerPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const arbitro = await obtenerArbitro_service_1.GetArbitroService.obtenerPorId(id);
        res.status(200).json({
            success: true,
            message: 'Árbitro obtenido exitosamente',
            data: arbitro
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
const obtenerPorClaveOrganizacion = async (req, res) => {
    try {
        const { clave_organizacion: clave } = req.params;
        // Validar formato básico de clave (ORG-XXX###-XXX##)
        const claveRegex = /^ORG-[A-Z]{3}\d{3}-[A-Z]{3}\d{2}$/i;
        if (!claveRegex.test(clave)) {
            res.status(400).json({
                success: false,
                message: 'Formato de clave de organización inválido',
                ejemplo: 'ARB-JUA001-PEG90'
            });
            return;
        }
        const arbitro = await obtenerArbitro_service_1.GetArbitroService.obtenerPorClaveOrganizacion(clave);
        res.status(200).json({
            success: true,
            message: 'Arbitro obtenido exitosamente',
            data: arbitro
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
        const arbitro = await obtenerArbitro_service_1.GetArbitroService.obtenerPorCorreo(correo);
        res.status(200).json({
            success: true,
            message: 'Arbitro obtenido exitosamente',
            data: arbitro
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
        const arbitro = await obtenerArbitro_service_1.GetArbitroService.obtenerPorCURP(curp);
        res.status(200).json({
            success: true,
            message: 'Organizador obtenido exitosamente',
            data: arbitro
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
