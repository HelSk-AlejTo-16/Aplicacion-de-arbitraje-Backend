
import Usuario, { IUsuario } from '../../../models/BD/Usuario.model';

export interface FiltrosOrganizador {
  estado?: 'activo' | 'inactivo' | 'suspendido';
  disponible?: boolean;
  search?: string;
}

export interface OpcionesPaginacion {
  pagina: number;
  limite: number;
  ordenarPor?: string;
  orden?: 'asc' | 'desc';
}

export class GetOrganizadorService{

    

 static async obtenerPorId(id: string): Promise<any> {
    const organizador = await Usuario.findOne({
      id_usuario: id,
      tipo: 'organizador'
    })
      .select('-datos_personales.contraseña')
      .lean();

    if (!organizador) {
      throw new Error('Organizador no encontrado');
    }

    return organizador;
  }

  // Nuevo método para obtener solo datos esenciales para lista
  static async obtenerMinimalPorClaveOrganizacion(clave: string): Promise<any> {
    const organizadores = await Usuario.find({
      'clave_organizacion': clave.toUpperCase(),
      tipo: 'organizador'
    })
      .select('id_usuario datos_personales.nombre datos_personales.apellido_p datos_personales.foto estado datos_especificos.clave_organizacion datos_especificos.datos_organizacion')
      .lean();

    return organizadores;
  }

  static async obtenerPorCorreo(correo: string): Promise<any> {
    const organizador = await Usuario.findOne({
      'datos_personales.correo': correo.toLowerCase(),
      tipo: 'organizador'
    })
      .select('-datos_personales.contraseña')
      .lean();

    if (!organizador) {
      throw new Error('Organizador no encontrado con ese correo');
    }
    return organizador;
  }

  static async obtenerPorCURP(curp: string): Promise<any> {
    const organizador = await Usuario.findOne({
      'datos_personales.curp': curp.toUpperCase(),
      tipo: 'organizador'
    })
      .select('-datos_personales.contraseña')
      .lean();
    if (!organizador) {
      throw new Error('Organizador no encontrado con ese CURP');
    }
    return organizador;
  }



  static async obtenerPorClaveOrganizacionPaginado(
    clave: string,
    filtros: any = {}, 
    opciones: any // OpcionesPaginacion
  ): Promise<any> {

    // 1. QUERY BASE
    // Solo buscamos usuarios de esa organización que sean 'observador'
    const query: any = {
      'clave_organizacion': clave.toUpperCase(),
      tipo: 'organizador' 
    };

    // 2. FILTROS BÁSICOS
    if (filtros.estado) {
      query.estado = filtros.estado;
    }

    // 3. BÚSQUEDA POR TEXTO (Nombre o Correo)
    if (filtros.search) {
      query.$or = [
        { 'datos_personales.nombre': { $regex: filtros.search, $options: 'i' } },
        { 'datos_personales.apellido_p': { $regex: filtros.search, $options: 'i' } },
        { 'datos_personales.apellido_m': { $regex: filtros.search, $options: 'i' } },
        { 'correo': { $regex: filtros.search, $options: 'i' } }
      ];
    }

    // 4. ORDENAMIENTO
    const skip = (opciones.pagina - 1) * opciones.limite;
    const sort: any = {};
    const direccionOrden = opciones.orden === 'desc' ? -1 : 1;

    if (opciones.ordenarPor === 'nombre') {
      // Ordenamiento compuesto para nombres
      sort['datos_personales.nombre'] = direccionOrden;
      sort['datos_personales.apellido_p'] = direccionOrden;
    } else {
      // Mapeo simple (Observador no tiene estadísticas complejas)
      const fieldMap: any = {
        'fecha_creacion': 'createdAt',
        'correo': 'correo'
      };

      // El truco para evitar el error de TypeScript con undefined
      const campo = opciones.ordenarPor || ''; 
      const mongoField = fieldMap[campo] || 'createdAt';
      
      sort[mongoField] = direccionOrden;
    }

    // 5. EJECUCIÓN (Sin Populate, porque el Observador es plano)
    const [observadores, total] = await Promise.all([
      Usuario.find(query)
        .select('-datos_personales.contraseña') // Seguridad
        .sort(sort)
        .skip(skip)
        .limit(opciones.limite)
        .lean(), // .lean() lo hace más rápido al devolver JSON puro
      Usuario.countDocuments(query)
    ]);

    const totalPaginas = Math.ceil(total / opciones.limite);

    return {
      data: observadores,
      paginacion: {
        pagina_actual: opciones.pagina,
        total_paginas: totalPaginas,
        total_items: total,
        limite: opciones.limite,
        tiene_siguiente: opciones.pagina < totalPaginas,
        tiene_anterior: opciones.pagina > 1
      }
    };
  }
   static async obtenerTodosLosOrganizadores(): Promise<any> {
      return await Usuario.find({ tipo: 'organizador' })
        .select('-datos_personales.contraseña')
        .lean();
    }
}










