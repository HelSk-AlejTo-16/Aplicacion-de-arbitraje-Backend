// controllers/usuarioController.ts
import { Request, Response } from "express";
import UsuarioService from "../../../services/usuario/create/createUsuario.service";

export const registrarUsuario = async (req: Request, res: Response): Promise<void> => {
  try {
    const { tipo } = req.params;
    const datos = req.body.datos ? req.body.datos : req.body;
    
    // Validar tipo de usuario
    const tiposValidos = ['organizador', 'participante', 'entrenador', 'arbitro', 'observador'];
    if (!tiposValidos.includes(tipo)) {
      res.status(400).json({
        success: false,
        message: 'Tipo de usuario no válido'
      });
      return;
    }

    // Crear usuario usando el servicio unificado
    const nuevoUsuario = await UsuarioService.crearUsuario({
      tipo: tipo as any,
      datos
    });

    // Obtener usuario sin contraseña para la respuesta
    const usuarioRespuesta = UsuarioService.obtenerUsuarioSinContraseña(nuevoUsuario);

    res.status(201).json({
      success: true,
      message: `${tipo.charAt(0).toUpperCase() + tipo.slice(1)} registrado exitosamente`,
      data: usuarioRespuesta
    });
  } catch (error: any) {
    console.error('Error al registrar usuario:', error);
    
    // Manejo de errores común
    if (error.name === 'ValidationError') {
      const errores = Object.values(error.errors).map((e: any) => e.message);
      res.status(400).json({
        success: false,
        message: 'Error de validación',
        errores
      });
      return;
    }

    if (error.code === 11000) {
      const campo = Object.keys(error.keyPattern)[0];
      res.status(409).json({
        success: false,
        message: `Ya existe un registro con ese ${campo}`
      });
      return;
    }

    if (error.message.includes('Ya existe') || error.message.includes('requerido')) {
      res.status(400).json({
        success: false,
        message: error.message
      });
      return;
    }

    // 🆕 Manejo de errores de categoría
    if (error.message.includes('edad') || error.message.includes('categoría') || error.message.includes('género')) {
      res.status(400).json({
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

// Controladores específicos
export const registrarOrganizador = async (req: Request, res: Response): Promise<void> => {
  req.params.tipo = 'organizador';
  await registrarUsuario(req, res);
};

export const registrarObservador = async (req: Request, res: Response): Promise<void> => {
  req.params.tipo = 'observador';
  await registrarUsuario(req, res);
};

// 🆕 Modificado para manejar archivos
export const registrarParticipante = async (req: Request, res: Response): Promise<void> => {
  try {
    console.log('🟢 PARTICIPANTE - Ejecutando código TypeScript actualizado');
    console.log('📥 Body ORIGINAL:', JSON.stringify(req.body, null, 2));
    
    req.params.tipo = 'participante';
    
    const files = (req as any).files;
    console.log('📎 Files:', files);
    
    // 🆕 Si ya tiene la estructura correcta (JSON), NO reconstruir
    if (req.body.datos_personales && typeof req.body.datos_personales === 'object') {
      console.log('✅ Body ya viene estructurado (JSON), usando directamente');
      await registrarUsuario(req, res);
      return;
    }
    
    // 🆕 Si viene plano (form-data), reconstruir
    console.log('🔄 Body plano (form-data), reconstruyendo...');
    req.body = {
      datos_personales: {
        nombre: req.body.nombre,
        apellido_p: req.body.apellido_paterno,
        apellido_m: req.body.apellido_materno,
        fecha_nacimiento: req.body.fecha_nacimiento,
        genero: req.body.genero,
        telefono: req.body.telefono,
        correo: req.body.correo,
        curp: req.body.curp,
        calle: req.body.calle,
        numero_exterior: req.body.numero_exterior,
        numero_interior: req.body.numero_interior,
        colonia: req.body.colonia,
        municipio: req.body.municipio,
        estado: req.body.estado,
        pais: req.body.pais || 'México',
        codigo_postal: req.body.codigo_postal
      },
      clave_organizacion: req.body.clave_organizacion,
      documentos: {
        permiso_tutor: files?.permiso_tutor?.[0]?.path || '',
        ine_tutor: files?.ine_tutor?.[0]?.path || '',
        acta_nacimiento: files?.acta_nacimiento?.[0]?.path || '',
        boleta_calificacion: files?.boleta_calificacion?.[0]?.path || '',
        RUA: files?.RUA?.[0]?.path || ''
      },
      datos_tutor: {
        nombre_completo: req.body.datos_tutor_nombre_completo,
        telefono: req.body.datos_tutor_telefono,
        correo: req.body.datos_tutor_correo,
        parentesco: req.body.datos_tutor_parentesco
      },
      categoria: {
        id_categoria: req.body.id_categoria
      }
    };
    
    console.log('📤 Body RECONSTRUIDO:', JSON.stringify(req.body, null, 2));
    
    await registrarUsuario(req, res);
    
  } catch (error: any) {
    console.error('Error en registrarParticipante:', error);
    res.status(500).json({
      success: false,
      message: 'Error al procesar datos del participante',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export const registrarEntrenador = async (req: Request, res: Response): Promise<void> => {
  req.params.tipo = 'entrenador';
  await registrarUsuario(req, res);
};

export const registrarArbitro = async (req: Request, res: Response): Promise<void> => {
  req.params.tipo = 'arbitro';
  await registrarUsuario(req, res);
};