// services/EquiposCategoriaService.ts
import mongoose from 'mongoose';
import Equipo, { IEquipo } from '../../../models/BD/Equipo';
import JugadorEquipo from '../../../models/BD/relation/JugadorEquipo.model';
import Usuario from '../../../models/BD/Usuario.model';
import Categoria from '../../../models/BD/Categoria';
import { IEquipoReducido } from '../../../models/types/liga/complementoLiga.types';


export interface IEquipoConJugadores {
  id_equipo: string;
  nombre_equipo: string;
  cantidad_jugadores: number;
  categoria: string;
  jugadores: Array<{
    id_jugador: string;
    nombre_completo: string;
    numero_camiseta: number;
    posicion: string;
    estado: string;
  }>;
}

export class EquiposCategoriaService {

  /**
   * Obtiene equipos que tienen al menos N jugadores en una categoría específica
   * @param categoria - Nombre o ID de la categoría
   * @param clave_organizador - Clave del organizador
   * @param cantidad_minima - Cantidad mínima de jugadores requeridos
   * @returns Array de equipos que cumplen el criterio
   */
  async obtenerEquiposPorCategoria(
    categoria: string,
    clave_organizadorF: string,
    cantidad_minima: number = 7
  ): Promise<IEquipoConJugadores[]> {
    try {
      // 1. Buscar equipos del organizador
      const equipos = await Equipo.find({
        clave_organizador: clave_organizadorF,
        estado: 'activo'
      }).lean();

      if (equipos.length === 0) {
        return [];
      }

      const equiposIds = equipos.map(e => e._id);

      // 2. Buscar relaciones jugador-equipo activas
      const jugadoresEquipos = await JugadorEquipo.find({
        id_equipo: { $in: equiposIds },
        estado: 'activo'
      }).lean();

      if (jugadoresEquipos.length === 0) {
        return [];
      }

      const jugadoresIds = jugadoresEquipos.map(je => je.id_jugador);

      const categoriaId = await Categoria.findById(categoria);

      // 3. Buscar jugadores con la categoría especificada
      const jugadoresConCategoria = await Usuario.find({
        _id: { $in: jugadoresIds },
        tipo: 'participante',
        estado: 'activo',
        $or: [
          { 'datos_especificos.categoria.nombre_categoria': categoria },
          { 'datos_especificos.categoria.id_categoria': categoriaId?._id }
        ]
      }).lean();

      // 4. Agrupar jugadores por equipo
      const equiposAgrupados = new Map<string, any[]>();

      for (const jugador of jugadoresConCategoria) {
        // Buscar la relación jugador-equipo
        const relacion = jugadoresEquipos.find(
          je => je.id_jugador.toString() === jugador._id.toString()
        );

        if (relacion) {
          const equipoId = relacion.id_equipo.toString();

          if (!equiposAgrupados.has(equipoId)) {
            equiposAgrupados.set(equipoId, []);
          }

          equiposAgrupados.get(equipoId)!.push({
            id_jugador: jugador._id.toString(),
            nombre_completo: `${jugador.datos_personales.nombre} ${jugador.datos_personales.apellido_p} ${jugador.datos_personales.apellido_m}`,
            numero_camiseta: relacion.configuracion.numero_camiseta,
            posicion: relacion.configuracion.posicion_principal,
            estado: relacion.estado,
            datos_jugador: jugador
          });
        }
      }

      // 5. Filtrar equipos que cumplen con la cantidad mínima
      const equiposValidos: IEquipoConJugadores[] = [];

      for (const equipo of equipos) {
        const equipoId = equipo._id.toString();
        const jugadores = equiposAgrupados.get(equipoId) || [];

        if (jugadores.length >= cantidad_minima) {
          equiposValidos.push({
            id_equipo: equipoId,
            nombre_equipo: equipo.nombre_equipo,
            cantidad_jugadores: jugadores.length,
            categoria,
            jugadores: jugadores.map(j => ({
              id_jugador: j.id_jugador,
              nombre_completo: j.nombre_completo,
              numero_camiseta: j.numero_camiseta,
              posicion: j.posicion,
              estado: j.estado
            }))
          });
        }
      }

      return equiposValidos.sort((a, b) =>
        b.cantidad_jugadores - a.cantidad_jugadores
      );

    } catch (error) {
      console.error('Error obteniendo equipos por categoría:', error);
      throw error;
    }
  }

  /**
 * Obtiene equipos que tienen al menos N jugadores en una categoría específica
 * @param categoria - Nombre o ID de la categoría
 * @param clave_organizador - Clave del organizador
 * @param cantidad_minima - Cantidad mínima de jugadores requeridos
 * @returns Array de equipos que cumplen el criterio
 */
  async obtenerEquiposPorCategoriaEnLiga(
    categoria: string,
    idEquipos: string[],
    cantidad_minima: number = 7
  ): Promise<IEquipoConJugadores[]> {
    try {
      // 1. Buscar equipos del organizador
      // Validación inicial
      if (!idEquipos?.length) {
        return [];
      }

      const equipos = await Equipo.find({
        clave_organizacion: { $in: idEquipos },
        estado: 'activo'
      }).lean();

      if (equipos.length === 0) {
        return [];
      }

      const equiposIds = equipos.map(e => e._id);

      // 2. Buscar relaciones jugador-equipo activas
      const jugadoresEquipos = await JugadorEquipo.find({
        id_equipo: { $in: equiposIds },
        estado: 'activo'
      }).lean();

      if (jugadoresEquipos.length === 0) {
        return [];
      }

      const jugadoresIds = jugadoresEquipos.map(je => je.id_jugador);

      const categoriaId = await Categoria.findById(categoria);

      // 3. Buscar jugadores con la categoría especificada
      const jugadoresConCategoria = await Usuario.find({
        _id: { $in: jugadoresIds },
        tipo: 'participante',
        estado: 'activo',
        $or: [
          { 'datos_especificos.categoria.nombre_categoria': categoria },
          { 'datos_especificos.categoria.id_categoria': categoriaId?._id }
        ]
      }).lean();

      // 4. Agrupar jugadores por equipo
      const equiposAgrupados = new Map<string, any[]>();

      for (const jugador of jugadoresConCategoria) {
        // Buscar la relación jugador-equipo
        const relacion = jugadoresEquipos.find(
          je => je.id_jugador.toString() === jugador._id.toString()
        );

        if (relacion) {
          const equipoId = relacion.id_equipo.toString();

          if (!equiposAgrupados.has(equipoId)) {
            equiposAgrupados.set(equipoId, []);
          }

          equiposAgrupados.get(equipoId)!.push({
            id_jugador: jugador._id.toString(),
            nombre_completo: `${jugador.datos_personales.nombre} ${jugador.datos_personales.apellido_p} ${jugador.datos_personales.apellido_m}`,
            numero_camiseta: relacion.configuracion.numero_camiseta,
            posicion: relacion.configuracion.posicion_principal,
            estado: relacion.estado,
            datos_jugador: jugador
          });
        }
      }

      // 5. Filtrar equipos que cumplen con la cantidad mínima
      const equiposValidos: IEquipoConJugadores[] = [];

      for (const equipo of equipos) {
        const equipoId = equipo._id.toString();
        const jugadores = equiposAgrupados.get(equipoId) || [];

        if (jugadores.length >= cantidad_minima) {
          equiposValidos.push({
            id_equipo: equipoId,
            nombre_equipo: equipo.nombre_equipo,
            cantidad_jugadores: jugadores.length,
            categoria,
            jugadores: jugadores.map(j => ({
              id_jugador: j.id_jugador,
              nombre_completo: j.nombre_completo,
              numero_camiseta: j.numero_camiseta,
              posicion: j.posicion,
              estado: j.estado
            }))
          });
        }
      }

      return equiposValidos.sort((a, b) =>
        b.cantidad_jugadores - a.cantidad_jugadores
      );

    } catch (error) {
      console.error('Error obteniendo equipos por categoría:', error);
      throw error;
    }
  }
  /**
* Obtiene equipos que tienen al menos N jugadores en una categoría específica
* @param categoria - Nombre o ID de la categoría
* @param clave_organizador - Clave del organizador
* @param cantidad_minima - Cantidad mínima de jugadores requeridos
* @returns Array de equipos que cumplen el criterio
*/
  async obtenerEquiposReducidosPorCategoriaEnLiga(
    categoria: string,
    idEquipos: string[],
    cantidad_minima: number = 7
  ): Promise<IEquipoReducido[]> {
    try {
      // Validación inicial
      if (!idEquipos?.length) {
        return [];
      }

      // 1. Buscar solo los campos necesarios de equipos
      const equipos = await Equipo.find(
        {
          clave_organizacion: { $in: idEquipos },
          estado: 'activo'
        },
        {
          nombre_equipo: 1,
          logo_equipo: 1,
          clave_organizacion: 1,
          estado: 1
        }
      ).lean();

      if (equipos.length === 0) {
        return [];
      }

      const equiposIds = equipos.map(e => e._id);

      // 2. Buscar relaciones jugador-equipo activas
      const jugadoresEquipos = await JugadorEquipo.find({
        id_equipo: { $in: equiposIds },
        estado: 'activo'
      }).select('id_jugador id_equipo').lean();

      if (jugadoresEquipos.length === 0) {
        return [];
      }

      // 3. Buscar jugadores con categoría
      const categoriaId = await Categoria.findById(categoria);

      // 3. Buscar jugadores con categoría
      const jugadoresConCategoria = await Usuario.find({
        _id: { $in: jugadoresEquipos.map(je => je.id_jugador) },
        tipo: 'participante',
        estado: 'activo',
        $or: [
          { 'datos_especificos.categoria.nombre_categoria': categoria },
          { 'datos_especificos.categoria.id_categoria': categoriaId?._id }
        ]
      }).select('_id').lean();

      // 4. Contar jugadores por equipo
      const jugadoresValidosSet = new Set(
        jugadoresConCategoria.map(j => j._id.toString())
      );

      const jugadoresPorEquipo = new Map<string, number>();
      for (const relacion of jugadoresEquipos) {
        if (jugadoresValidosSet.has(relacion.id_jugador.toString())) {
          const equipoId = relacion.id_equipo.toString();
          jugadoresPorEquipo.set(equipoId, (jugadoresPorEquipo.get(equipoId) || 0) + 1);
        }
      }

      // 5. Filtrar y mapear equipos reducidos
      const equiposValidos: IEquipoReducido[] = [];

      for (const equipo of equipos) {
        const equipoId = equipo._id.toString();
        const cantidadJugadores = jugadoresPorEquipo.get(equipoId) || 0;

        if (cantidadJugadores >= cantidad_minima) {
          equiposValidos.push({
            _id: equipo._id,
            nombre_equipo: equipo.nombre_equipo,
            logo_equipo: equipo.logo_equipo,
            clave_organizacion: equipo.clave_organizacion,
            estado: equipo.estado
          });
        }
      }

      return equiposValidos;

    } catch (error) {
      console.error('Error obteniendo equipos reducidos por categoría:', error);
      throw error;
    }
  }

  /**
   * Obtiene resumen de equipos por todas las categorías de una liga
   */
  async obtenerResumenEquiposPorCategorias(
    categorias: string[],
    clave_organizador: string,
    cantidad_minima: number = 7
  ): Promise<Map<string, IEquipoConJugadores[]>> {
    const resumen = new Map<string, IEquipoConJugadores[]>();

    for (const categoria of categorias) {
      const equipos = await this.obtenerEquiposPorCategoria(
        categoria,
        clave_organizador,
        cantidad_minima
      );
      resumen.set(categoria, equipos);
    }

    return resumen;
  }

  /**
   * Verifica si un equipo tiene suficientes jugadores en una categoría
   */
  async verificarEquipoTieneJugadores(
    id_equipo: string,
    categoria: string,
    cantidad_minima: number = 7
  ): Promise<boolean> {
    try {
      // Buscar jugadores del equipo en esa categoría
      const jugadoresEquipo = await JugadorEquipo.find({
        id_equipo,
        estado: 'activo'
      }).lean();

      const jugadoresIds = jugadoresEquipo.map(je => je.id_jugador);

      const jugadoresConCategoria = await Usuario.countDocuments({
        _id: { $in: jugadoresIds },
        tipo: 'participante',
        estado: 'activo',
        $or: [
          { 'datos_especificos.categoria.nombre_categoria': categoria },
          { 'datos_especificos.categoria.id_categoria': categoria }
        ]
      });

      return jugadoresConCategoria >= cantidad_minima;

    } catch (error) {
      console.error('Error verificando jugadores del equipo:', error);
      return false;
    }
  }

  /**
   * Obtiene estadísticas de jugadores por categoría en un equipo
   */
  async obtenerEstadisticasEquipoPorCategoria(
    id_equipo: string
  ): Promise<Map<string, number>> {
    try {
      const jugadoresEquipo = await JugadorEquipo.find({
        id_equipo,
        estado: 'activo'
      }).lean();

      const jugadoresIds = jugadoresEquipo.map(je => je.id_jugador);

      const jugadores = await Usuario.find({
        _id: { $in: jugadoresIds },
        tipo: 'participante',
        estado: 'activo'
      }).lean();

      const estadisticas = new Map<string, number>();

      for (const jugador of jugadores) {
        const categoria = jugador.datos_especificos?.categoria?.nombre_categoria || 'Sin categoría';
        estadisticas.set(categoria, (estadisticas.get(categoria) || 0) + 1);
      }

      return estadisticas;

    } catch (error) {
      console.error('Error obteniendo estadísticas:', error);
      return new Map();
    }
  }
}

export default new EquiposCategoriaService();