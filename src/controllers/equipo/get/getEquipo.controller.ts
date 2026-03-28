import { Request, Response } from 'express';
import { GetEquipoService } from '../../../services/equipo/get/getEquipo.service';

/**
 * Obtiene todos los equipos
 */
export const obtenerTodosLosEquipos = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const equipos = await GetEquipoService.obtenerTodosLosEquipos();

        res.status(200).json({
            success: true,
            message: 'Equipos obtenidos exitosamente',
            data: equipos
        });
    } catch (error: any) {
        console.error('Error al obtener equipos:', error);

        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Obtiene un equipo por ID
 */
export const obtenerPorId = async (
    req: Request<{ id: string }>,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;

        const equipo = await GetEquipoService.obtenerPorId(id);

        res.status(200).json({
            success: true,
            message: 'Equipo obtenido exitosamente',
            data: equipo
        });
    } catch (error: any) {
        console.error('Error al obtener equipo:', error);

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

/**
 * Obtiene un equipo por clave de organización
 */
export const obtenerPorClaveOrganizacion = async (
    req: Request<{ clave_organizacion: string }>,
    res: Response
): Promise<void> => {
    try {
        const { clave_organizacion: clave } = req.params;

        // Validar formato básico de clave (EQP-XXX-#######)
        const claveRegex = /^ORG-[A-Z]{3}-\d{7}$/i;
        if (!claveRegex.test(clave)) {
            res.status(400).json({
                success: false,
                message: 'Formato de clave de organización inválido',
                ejemplo: 'EQP-BAL-2025002'
            });
            return;
        }

        const equipo = await GetEquipoService.obtenerPorClaveOrganizacion(clave);

        res.status(200).json({
            success: true,
            message: 'Equipo obtenido exitosamente',
            data: equipo
        });

    } catch (error: any) {
        console.error('Error al obtener equipo por clave:', error);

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

/**
 * Obtiene un equipo por nombre
 */
export const obtenerPorNombre = async (
    req: Request<{ nombre: string }>,
    res: Response
): Promise<void> => {
    try {
        const { nombre } = req.params;

        const equipo = await GetEquipoService.obtenerPorNombre(nombre);

        res.status(200).json({
            success: true,
            message: 'Equipo obtenido exitosamente',
            data: equipo
        });
    } catch (error: any) {
        console.error('Error al obtener equipo por nombre:', error);

        if (error.message.includes('no encontrado') || error.message.includes('No hay ninguno')) {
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

/**
 * Obtiene equipos por ID de organizador
 */
export const obtenerPorClaveOrganizacions = async (
    req: Request<{ id: string }>,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;

        const equipo = await GetEquipoService.obtenerPorClaveOrganizador(id);
        res.status(200).json({
            success: true,
            message: 'Equipo obtenido exitosamente',
            data: equipo
        });
    } catch (error: any) {
        console.error('Error al obtener equipo por ID de organizador:', error);

        if (error.message.includes('no encontrado') || error.message.includes('todavía no tiene')) {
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

/**
 * Obtiene equipos por ID de entrenador
 */
export const obtenerPorIdEntrenador = async (
    req: Request<{ id: string }>,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;

        const equipo = await GetEquipoService.obtenerPorClaveEntrenador(id);

        res.status(200).json({
            success: true,
            message: 'Equipo obtenido exitosamente',
            data: equipo
        });
    } catch (error: any) {
        console.error('Error al obtener equipo por ID de entrenador:', error);

        if (error.message.includes('no encontrado') || error.message.includes('todavía no tiene')) {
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

/**
 * Obtiene las estadísticas de un equipo agrupadas por liga
 */
export const obtenerEstadisticasLiga = async (
    req: Request<{ id: string }>,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;

        const estadisticas = await GetEquipoService.obtenerEstadisticasAgrupadas(id);

        res.status(200).json({
            success: true,
            message: 'Estadísticas por liga obtenidas exitosamente',
            data: estadisticas
        });
    } catch (error: any) {
        console.error('Error al obtener estadísticas por liga:', error);
        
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