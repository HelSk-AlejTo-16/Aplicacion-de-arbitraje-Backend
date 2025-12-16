import Usuario, { IUsuario } from '../../../../models/BD/Usuario.model';


// ... (Las interfaces se mantienen igual)
export interface FiltrosParticipante {
  estado?: string;
  search?: string;
  categoria?: string; // ID de la categoría para filtrar
 equipo?: string; 
}

export interface OpcionesPaginacion {
  pagina: number;
  limite: number;
  ordenarPor?: string;
  orden?: 'asc' | 'desc';
}



export class GetParticipanteService{

static async obtenerPorClaveOrganizacionPaginado(
    clave: string,
    filtros: FiltrosParticipante = {},
    opciones: OpcionesPaginacion
  ): Promise<any> {

    // ---------------------------------------------------------
    // 1. QUERY BASE
    // ---------------------------------------------------------
    const query: any = {
      'clave_organizacion': clave.toUpperCase(),
      tipo: 'participante' // <--- CAMBIO IMPORTANTE
    };

    // ---------------------------------------------------------
    // 2. APLICAR FILTROS
    // ---------------------------------------------------------
    
    // Filtro de Estado
    if (filtros.estado) {
      query.estado = filtros.estado;
    }

    // Filtro de Categoría (NUEVO: Específico de Participante)
    // Asumimos que la estructura en BD es datos_especificos.categoria.id_categoria
    if (filtros.categoria) {
      query['datos_especificos.categoria.id_categoria'] = filtros.categoria;
    }

    // Filtro de Búsqueda (Texto) - Se mantiene igual
    if (filtros.search) {
      query.$or = [
        { 'datos_personales.nombre': { $regex: filtros.search, $options: 'i' } },
        { 'datos_personales.apellido_p': { $regex: filtros.search, $options: 'i' } },
        { 'datos_personales.apellido_m': { $regex: filtros.search, $options: 'i' } },
        // A veces es útil buscar por CURP en jugadores
        // { 'datos_personales.curp': { $regex: filtros.search, $options: 'i' } } 
      ];
    }

    // ---------------------------------------------------------
    // 3. PAGINACIÓN Y ORDENAMIENTO
    // ---------------------------------------------------------
    const skip = (opciones.pagina - 1) * opciones.limite;
    const sort: any = {};
    const direccionOrden = opciones.orden === 'desc' ? -1 : 1;

    if (opciones.ordenarPor === 'nombre') {
      sort['datos_personales.nombre'] = direccionOrden;
      sort['datos_personales.apellido_p'] = direccionOrden;
      sort['datos_personales.apellido_m'] = direccionOrden;
    } else {
      // MAPEO DE CAMPOS (Modificado para Participante)
      const fieldMap: any = {
        'fecha_creacion': 'createdAt',
        'edad': 'datos_personales.fecha_nacimiento', // Ordenar por fecha nac. = ordenar por edad
        'categoria': 'datos_especificos.categoria.id_categoria' // Agrupar por categoría
      };

      // Solución al error de "undefined index"
      const campo = opciones.ordenarPor || '';
      const mongoField = fieldMap[campo] || 'createdAt';
      
      sort[mongoField] = direccionOrden;
    }

    // ---------------------------------------------------------
    // 4. EJECUCIÓN (CON POPULATE)
    // ---------------------------------------------------------
    const [participantes, total] = await Promise.all([
      Usuario.find(query)
        .select('-datos_personales.contraseña') // Ocultar password
        // POPULATE: Traemos el nombre de la categoría en lugar de solo el ID
        .populate('datos_especificos.categoria.id_categoria', 'nombre_categoria codigo_categoria') 
        .sort(sort)
        .skip(skip)
        .limit(opciones.limite)
        .lean(),
      Usuario.countDocuments(query)
    ]);

    const totalPaginas = Math.ceil(total / opciones.limite);

    return {
      data: participantes, // Renombrado genérico o puedes usar 'participantes'
      paginacion: {
        pagina_actual: opciones.pagina,
        total_paginas: totalPaginas,
        total_items: total, // Renombrado de total_arbitros a total_items
        limite: opciones.limite,
        tiene_siguiente: opciones.pagina < totalPaginas,
        tiene_anterior: opciones.pagina > 1
      }
    };
  }

  static async obtenerPorId(id: string): Promise<any> {
    const participante = await Usuario.findOne({
      id_usuario: id,
      tipo: 'participante'
    })
      .select('-datos_personales.contraseña')
      .lean();

    if (!participante) {
      throw new Error('participante no encontrado');
    }

    return participante;
  }

  // Nuevo método para obtener solo datos esenciales para lista
  static async obtenerMinimalPorClaveOrganizacion(clave: string): Promise<any> {
    const participante = await Usuario.find({
      'clave_organizacion': clave.toUpperCase(),
      tipo: 'participante'
    })
      .select([
        'id_usuario',
        'datos_personales.nombre',
        'datos_personales.apellido_p',
        'datos_personales.foto',
        'estado', // El estado suele estar en la raíz (UsuarioBase), no dentro de específicos
        'datos_especificos.categoria',            // <--- Importante
        'datos_especificos.estadisticas_generales' // <--- El nombre correcto
      ].join(' ')) // join(' ') une todo en un string separado por espacios

      .populate('datos_especificos.categoria.id_categoria', 'nombre_categoria') 
      
      .lean();

    return participante;
  }


 static async obtenerPorCorreo(correo: string): Promise<any> {
    const participante = await Usuario.findOne({
      'datos_personales.correo': correo.toLowerCase(),
      tipo: 'participante'
    })
      .select('-datos_personales.contraseña')
      .populate('datos_especificos.categoria.id_categoria', 'nombre_categoria') // <--- Populate agregado
      .lean();

    if (!participante) {
      throw new Error('Participante no encontrado con ese correo');
    }
    return participante;
  }

  // 5. OBTENER POR CURP
  static async obtenerPorCURP(curp: string): Promise<any> {
    const participante = await Usuario.findOne({
      'datos_personales.curp': curp.toUpperCase(),
      tipo: 'participante'
    })
      .select('-datos_personales.contraseña')
      .populate('datos_especificos.categoria.id_categoria', 'nombre_categoria') // <--- Populate agregado
      .lean();

    if (!participante) {
      throw new Error('Participante no encontrado con ese CURP'); // <--- Texto corregido
    }
    return participante;
  }


  static async obtenerTodosLosParticipantes(): Promise<any> {
    return await Usuario.find({ tipo: 'participante' })
      .select('-datos_personales.contraseña')
      .lean();
  }

}






