import { Request, Response } from 'express';
import GetUsuarioService from '../../../services/usuario/get/getUsuario.service';

class GetUsuarioController {

  /**
   * GET /api/usuarios/:tipo
   * Obtiene todos los usuarios de un tipo específico con paginación
   */
  async obtenerTodos(req: Request, res: Response): Promise<void> {
    try {
      const { tipo } = req.params;
      const {
        pagina = 1,
        limite = 10,
        estado,
        busqueda
      } = req.query;

      // Validar tipo
      const tiposValidos = ['organizador', 'participante', 'entrenador', 'arbitro', 'observador'];
      if (!tiposValidos.includes(tipo)) {
        res.status(400).json({
          success: false,
          message: `Tipo de usuario inválido. Tipos válidos: ${tiposValidos.join(', ')}`
        });
        return;
      }

      const resultado = await GetUsuarioService.obtenerTodos(
        tipo as 'organizador' | 'participante' | 'entrenador' | 'arbitro',
        Number(pagina),
        Number(limite),
        estado as 'activo' | 'inactivo' | 'suspendido' | undefined,
        busqueda as string | undefined
      );

      res.status(200).json({
        success: true,
        data: resultado.usuarios,
        pagination:  {
          pagina_actual: resultado.pagina,
          total_paginas: resultado.totalPaginas,
          total_items: resultado.total,
          limite: Number(limite),
          tiene_siguiente: resultado.pagina < resultado.totalPaginas,
          tiene_anterior: resultado.pagina > 1
        }
      });

    } catch (error: any) {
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
  async obtenerPorId(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const usuario = await GetUsuarioService.obtenerPorId(id);

      res.status(200).json({
        success: true,
        data: usuario
      });
    } catch (error: any) {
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
  async obtenerPorClaveOrganizacion(req: Request, res: Response): Promise<void> {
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

      const usuario = await GetUsuarioService.obtenerPorClaveOrganizacion(
        clave,
        tipo as 'organizador' | 'participante' | 'entrenador' | 'arbitro'
      );

      res.status(200).json({
        success: true,
        data: usuario
      });
    } catch (error: any) {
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
  async obtenerTodosPorClaveOrganizacion(req: Request, res: Response): Promise<void> {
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

      const usuario = await GetUsuarioService.obtenerTodosPorClaveYTipo(
        clave,
        tipo as 'organizador' | 'participante' | 'entrenador' | 'arbitro'
      );

      console.log(usuario);

      res.status(200).json({
        success: true,
        data: usuario
      });
    } catch (error: any) {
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
  async obtenerPorIdOClave(req: Request, res: Response): Promise<void> {
    try {
      const { identificador } = req.params;
      const usuario = await GetUsuarioService.obtenerPorIdOClave(identificador);

      res.status(200).json({
        success: true,
        data: usuario
      });
    } catch (error: any) {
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
  async obtenerPorCorreo(req: Request, res: Response): Promise<void> {
    try {
      const { correo } = req.params;
      const usuario = await GetUsuarioService.obtenerPorCorreo(correo);

      res.status(200).json({
        success: true,
        data: usuario
      });
    } catch (error: any) {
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
  async obtenerPorCURP(req: Request, res: Response): Promise<void> {
    try {
      const { curp } = req.params;
      const usuario = await GetUsuarioService.obtenerPorCURP(curp);

      res.status(200).json({
        success: true,
        data: usuario
      });
    } catch (error: any) {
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
  async obtenerPorINE(req: Request, res: Response): Promise<void> {
    try {
      const { ine } = req.params;
      const usuario = await GetUsuarioService.obtenerPorINE(ine);

      res.status(200).json({
        success: true,
        data: usuario
      });
    } catch (error: any) {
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
  async obtenerEstadisticas(req: Request, res: Response): Promise<void> {
    try {
      const estadisticas = await GetUsuarioService.obtenerEstadisticas();

      res.status(200).json({
        success: true,
        data: estadisticas
      });
    } catch (error: any) {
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
  async obtenerEstadisticasDetalladas(req: Request, res: Response): Promise<void> {
    try {
      const estadisticas = await GetUsuarioService.obtenerEstadisticasDetalladas();

      res.status(200).json({
        success: true,
        data: estadisticas
      });
    } catch (error: any) {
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
  async buscarUsuariosAvanzado(req: Request, res: Response): Promise<void> {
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

      const usuarios = await GetUsuarioService.buscarUsuariosAvanzado(
        tipo as 'organizador' | 'participante' | 'entrenador' | 'arbitro',
        criterios
      );

      res.status(200).json({
        success: true,
        data: usuarios,
        total: usuarios.length
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: 'Error en la búsqueda avanzada',
        error: error.message
      });
    }
  }
}

export default new GetUsuarioController();