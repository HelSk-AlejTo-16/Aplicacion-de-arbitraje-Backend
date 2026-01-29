import Equipo, { IEquipo } from '../../../models/BD/Equipo';
import { Types } from 'mongoose';

interface IActualizarDatosEquipoDTO {
  logo_equipo?: string;
  lugar_residencia?: {
    colonia?: string;
    municipio?: string;
    estado?: string;
  };
  estado: 'activo' | 'inactivo' | 'suspendido';
}

interface IJugadorDTO {
  id_jugador: string;
  posicion_principal: string;
  posiciones_secundarias?: string[];
  numero_camiseta: number;
  estado?: 'activo' | 'inactivo' | 'lesionado' | 'suspendido';
}

interface IActualizarJugadorDTO {
  posicion_principal?: string;
  posiciones_secundarias?: string[];
  numero_camiseta?: number;
  estado?: 'activo' | 'inactivo' | 'lesionado' | 'suspendido';
}

class ActualizarEquipoService {
  /**
   * Actualiza datos generales del equipo (logo, lugar_residencia)
   */
  async actualizarDatosEquipo(
    identificador: string,
    datos: IActualizarDatosEquipoDTO
  ): Promise<IEquipo | null> {
    const equipo = await this.buscarEquipo(identificador);

    if (!equipo) {
      throw new Error('Equipo no encontrado');
    }

    // if (equipo.estado === 'inactivo') {
    //   throw new Error('No se puede actualizar un equipo inactivo');
    // }

    // Actualizar logo si se proporciona
    if (datos.logo_equipo !== undefined) {
      equipo.logo_equipo = datos.logo_equipo;
    }

    // Actualizar lugar_residencia si se proporciona
    if (datos.lugar_residencia) {
      equipo.datos_equipo.lugar_residencia = {
        ...equipo.datos_equipo.lugar_residencia,
        ...datos.lugar_residencia
      };
    }

    if(datos.estado){
      equipo.estado = datos.estado
    }
    await equipo.save();
    return equipo;
  }

  // /**
  //  * Agrega un jugador al equipo
  //  */
  // async agregarJugador(
  //   identificador: string,
  //   jugador: IJugadorDTO
  // ): Promise<IEquipo | null> {
  //   const equipo = await this.buscarEquipo(identificador);

  //   if (!equipo) {
  //     throw new Error('Equipo no encontrado');
  //   }

  //   if (equipo.estado === 'inactivo') {
  //     throw new Error('No se puede agregar jugadores a un equipo inactivo');
  //   }

  //   // Verificar si el jugador ya está en el equipo
  //   const jugadorExistente = equipo.jugadores.find(
  //     j => j.id_jugador.toString() === jugador.id_jugador
  //   );

  //   if (jugadorExistente) {
  //     throw new Error('El jugador ya pertenece a este equipo');
  //   }

  //   // Verificar disponibilidad del número de camiseta
  //   if (!equipo.numeros_camiseta.disponibles.includes(jugador.numero_camiseta)) {
  //     const ocupado = equipo.numeros_camiseta.ocupados.find(
  //       n => n.numero === jugador.numero_camiseta
  //     );
  //     if (ocupado) {
  //       throw new Error(`El número ${jugador.numero_camiseta} ya está ocupado`);
  //     }
  //     if (equipo.numeros_camiseta.numeros_retirados.includes(jugador.numero_camiseta)) {
  //       throw new Error(`El número ${jugador.numero_camiseta} está retirado`);
  //     }
  //   }

  //   // Agregar jugador
  //   equipo.jugadores.push({
  //     id_jugador: new Types.ObjectId(jugador.id_jugador),
  //     fecha_inscripcion: new Date(),
  //     posicion_principal: jugador.posicion_principal,
  //     posiciones_secundarias: jugador.posiciones_secundarias || [],
  //     numero_camiseta: jugador.numero_camiseta,
  //     estado: jugador.estado || 'activo',
  //     fecha_asignacion_numero: new Date(),
  //     historial_numeros: [jugador.numero_camiseta]
  //   });

  //   // Actualizar números de camiseta
  //   equipo.numeros_camiseta.disponibles = equipo.numeros_camiseta.disponibles.filter(
  //     n => n !== jugador.numero_camiseta
  //   );
  //   equipo.numeros_camiseta.ocupados.push({
  //     numero: jugador.numero_camiseta,
  //     id_jugador: new Types.ObjectId(jugador.id_jugador)
  //   });

  //   await equipo.save();
  //   return equipo;
  // }

  // /**
  //  * Actualiza datos de un jugador existente
  //  */
  // async actualizarJugador(
  //   identificadorEquipo: string,
  //   idJugador: string,
  //   datos: IActualizarJugadorDTO
  // ): Promise<IEquipo | null> {
  //   const equipo = await this.buscarEquipo(identificadorEquipo);

  //   if (!equipo) {
  //     throw new Error('Equipo no encontrado');
  //   }

  //   if (equipo.estado === 'inactivo') {
  //     throw new Error('No se puede actualizar jugadores en un equipo inactivo');
  //   }

  //   const jugadorIndex = equipo.jugadores.findIndex(
  //     j => j.id_jugador.toString() === idJugador
  //   );

  //   if (jugadorIndex === -1) {
  //     throw new Error('Jugador no encontrado en este equipo');
  //   }

  //   const jugador = equipo.jugadores[jugadorIndex];

  //   // Actualizar posición principal
  //   if (datos.posicion_principal) {
  //     jugador.posicion_principal = datos.posicion_principal;
  //   }

  //   // Actualizar posiciones secundarias
  //   if (datos.posiciones_secundarias) {
  //     jugador.posiciones_secundarias = datos.posiciones_secundarias;
  //   }

  //   // Actualizar estado
  //   if (datos.estado) {
  //     jugador.estado = datos.estado;
  //   }

  //   // Cambiar número de camiseta
  //   if (datos.numero_camiseta && datos.numero_camiseta !== jugador.numero_camiseta) {
  //     // Verificar disponibilidad
  //     if (!equipo.numeros_camiseta.disponibles.includes(datos.numero_camiseta)) {
  //       throw new Error(`El número ${datos.numero_camiseta} no está disponible`);
  //     }

  //     const numeroAnterior = jugador.numero_camiseta;

  //     // Liberar número anterior
  //     equipo.numeros_camiseta.ocupados = equipo.numeros_camiseta.ocupados.filter(
  //       n => n.numero !== numeroAnterior
  //     );
  //     equipo.numeros_camiseta.disponibles.push(numeroAnterior);

  //     // Asignar nuevo número
  //     equipo.numeros_camiseta.disponibles = equipo.numeros_camiseta.disponibles.filter(
  //       n => n !== datos.numero_camiseta
  //     );
  //     equipo.numeros_camiseta.ocupados.push({
  //       numero: datos.numero_camiseta,
  //       id_jugador: jugador.id_jugador
  //     });

  //     // Actualizar jugador
  //     jugador.historial_numeros.push(datos.numero_camiseta);
  //     jugador.numero_camiseta = datos.numero_camiseta;
  //     jugador.fecha_asignacion_numero = new Date();
  //   }

  //   equipo.jugadores[jugadorIndex] = jugador;
  //   await equipo.save();
  //   return equipo;
  // }

  // /**
  //  * Elimina un jugador del equipo
  //  */
  // async eliminarJugador(
  //   identificadorEquipo: string,
  //   idJugador: string
  // ): Promise<IEquipo | null> {
  //   const equipo = await this.buscarEquipo(identificadorEquipo);

  //   if (!equipo) {
  //     throw new Error('Equipo no encontrado');
  //   }

  //   const jugadorIndex = equipo.jugadores.findIndex(
  //     j => j.id_jugador.toString() === idJugador
  //   );

  //   if (jugadorIndex === -1) {
  //     throw new Error('Jugador no encontrado en este equipo');
  //   }

  //   const jugador = equipo.jugadores[jugadorIndex];
  //   const numeroCamiseta = jugador.numero_camiseta;

  //   // Liberar número de camiseta
  //   equipo.numeros_camiseta.ocupados = equipo.numeros_camiseta.ocupados.filter(
  //     n => n.numero !== numeroCamiseta
  //   );
  //   equipo.numeros_camiseta.disponibles.push(numeroCamiseta);
  //   equipo.numeros_camiseta.disponibles.sort((a, b) => a - b);

  //   // Eliminar jugador
  //   equipo.jugadores.splice(jugadorIndex, 1);

  //   await equipo.save();
  //   return equipo;
  // }

  // /**
  //  * Busca un equipo por ID, clave o nombre
  //  */
  private async buscarEquipo(identificador: string): Promise<IEquipo | null> {
    const esObjectIdValido = Types.ObjectId.isValid(identificador);

    const query: { $or: any[] } = {
      $or: [
        { clave_organizacion: identificador.toUpperCase() },
        { nombre_equipo: { $regex: new RegExp(`^${identificador}$`, 'i') } }
      ]
    };

    if (esObjectIdValido) {
      query.$or.push({ _id: identificador });
    }

    return await Equipo.findOne(query);
  }
}

export default new ActualizarEquipoService();