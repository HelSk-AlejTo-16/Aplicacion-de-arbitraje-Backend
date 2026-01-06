import Usuario, { IUsuario } from '../../../models/BD/Usuario.model';

export interface FiltrosEntrenador {
  estado?: 'activo' | 'inactivo' | 'suspendido';
  search?: string;
}

export interface OpcionesPaginacion {
  pagina: number;
  limite: number;
  ordenarPor?: string;
  orden?: 'asc' | 'desc';
}

export class GetEntrenadorService {
  static async obtenerEntrenadoresPorClave(
    clave: string,
    filtros: any = {}, // Filtros más simples
    opciones: OpcionesPaginacion
  ): Promise<any> {

    // 1. QUERY BASE
    // Solo filtramos por organización y el tipo correcto
    const query: any = {
      'clave_organizacion': clave.toUpperCase(),
      tipo: 'entrenador' 
    };

    // 2. APLICAR FILTROS (Solo los generales)
    
    // Filtro de estado (Activo/Inactivo) si aplica
    if (filtros.estado) {
      query.estado = filtros.estado;
    }

    // Búsqueda por texto (Nombre, Apellidos, ID)
    // Esto es muy útil aunque no tenga datos específicos
    if (filtros.search) {
      query.$or = [
        { 'datos_personales.nombre': { $regex: filtros.search, $options: 'i' } },
        { 'datos_personales.apellido_p': { $regex: filtros.search, $options: 'i' } },
        { 'datos_personales.apellido_m': { $regex: filtros.search, $options: 'i' } },
        // Si tienes email en la base, es útil buscar por ahí también
        { 'correo': { $regex: filtros.search, $options: 'i' } } 
      ];
    }

    // 3. PAGINACIÓN
    const skip = (opciones.pagina - 1) * opciones.limite;

    // 4. ORDENAMIENTO (Simplificado)
    const sort: any = {};
    const direccionOrden = opciones.orden === 'desc' ? -1 : 1;

    if (opciones.ordenarPor === 'nombre') {
      sort['datos_personales.nombre'] = direccionOrden;
      sort['datos_personales.apellido_p'] = direccionOrden;
    } else {
      // Mapeo simple: al no tener estadísticas, solo ordenamos por metadatos
      const fieldMap: any = {
        'fecha_creacion': 'createdAt',
        'correo': 'correo'
      };

      const mongoField = fieldMap[opciones.ordenarPor|| ''] || 'createdAt';
      sort[mongoField] = direccionOrden;
    }

    // 5. EJECUCIÓN
    const [entrenadores, total] = await Promise.all([
      Usuario.find(query)
        .select('-datos_personales.contraseña') // Seguridad
        .sort(sort)
        .skip(skip)
        .limit(opciones.limite)
        .lean(),
      Usuario.countDocuments(query)
    ]);

    const totalPaginas = Math.ceil(total / opciones.limite);

    return {
      data: entrenadores, 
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
  static async obtenerPorId(id: string): Promise<any> {
    const entrenador = await Usuario.findOne({ id_usuario: id, tipo: 'entrenador' })
      .select('-datos_personales.contraseña').lean();

    if (!entrenador) {
      throw new Error('Árbitro no encontrado');
    }

    return entrenador;

  }
  static async obtenerPorClaveOrganizacion(clave: string): Promise<any> {
    const entrenador = await Usuario.find({
      'clave_organizacion': clave.toUpperCase(),
      tipo: 'entrenador'
    })
      .select('-datos_personales.contraseña')
      .lean();
    if (!entrenador) {
      throw new Error('Árbitro no encontrado para esa organización');
    }
    return entrenador;
  }

  static async obtenerPorCorreo(correo: string): Promise<any> {
    const entrenador = await Usuario.findOne({
      'datos_personales.correo': correo.toLowerCase(),
      tipo: 'entrenador'
    })
      .select('-datos_personales.contraseña')
      .lean();

    if (!entrenador) {
      throw new Error('Organizador no encontrado con ese correo');
    }
    return entrenador;
  }

  static async obtenerPorCURP(curp: string): Promise<any> {
    const entrenador = await Usuario.findOne({
      'datos_personales.curp': curp.toUpperCase(),
      tipo: 'entrenador'
    })
      .select('-datos_personales.contraseña')
      .lean();
    if (!entrenador) {
      throw new Error('Organizador no encontrado con ese CURP');
    }
    return entrenador;
  }



  static async obtenerTodosLosEntrenadores(): Promise<any> {
    return await Usuario.find({ tipo: 'entrenador' })
      .select('-datos_personales.contraseña')
      .lean();
  }

}