// controllers/usuarioController.ts
import { Request, Response } from "express";
import UsuarioService from "../../../services/usuario/create/createUsuario.service";
import { CloudinaryService } from '../../../services/cloudinary/cloudinary.service'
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
    console.log('🟢 PARTICIPANTE - Procesando Registro con Cloudinary');
    
    // 1. Procesar Archivos con Cloudinary
    // -----------------------------------------------------
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const urlsDocumentos: any = {};
    let urlFotoPerfil = '';

    // Función helper para subir solo si el archivo existe
    const subirSiExiste = async (campo: string, carpeta: string) => {
      if (files && files[campo] && files[campo][0]) {
        console.log(`📤 Subiendo ${campo} a Cloudinary...`);
        const resultado = await CloudinaryService.subirArchivo(
          files[campo][0].path, 
          carpeta
        );
        return resultado.url;
      }
      return ''; // Retorna string vacío si no hay archivo
    };

    // Subida paralela (opcional, pero recomendado si son muchos) o secuencial
    urlFotoPerfil = await subirSiExiste('foto', 'participantes/fotos');
    
    urlsDocumentos.permiso_tutor = await subirSiExiste('permiso_tutor', 'participantes/documentos');
    urlsDocumentos.ine_tutor = await subirSiExiste('ine_tutor', 'participantes/documentos');
    urlsDocumentos.acta_nacimiento = await subirSiExiste('acta_nacimiento', 'participantes/documentos');
    urlsDocumentos.boleta_calificacion = await subirSiExiste('boleta_calificacion', 'participantes/documentos');
    urlsDocumentos.RUA = await subirSiExiste('RUA', 'participantes/documentos');


    // 2. Reconstrucción del Body (Form-Data a Estructura de Modelo)
    // -----------------------------------------------------
    console.log('🔄 Reconstruyendo req.body con URLs de Cloudinary...');

    // NOTA: Sobreescribimos req.body completamente con la estructura que espera tu modelo Mongoose
    req.body = {
      tipo: 'participante', // Forzamos el tipo
      clave_organizacion: req.body.clave_organizacion, // Dato raíz
      
      datos_personales: {
        nombre: req.body.nombre,
        apellido_p: req.body.apellido_paterno, // Asegúrate que el frontend mande 'apellido_paterno'
        apellido_m: req.body.apellido_materno,
        fecha_nacimiento: req.body.fecha_nacimiento,
        genero: req.body.genero,
        telefono: req.body.telefono,
        correo: req.body.correo,
        curp: req.body.curp,
        // Foto de perfil obtenida de Cloudinary
        foto: urlFotoPerfil, 
        
        // Dirección (si viene desglosada)
        calle: req.body.calle,
        numero_exterior: req.body.numero_exterior,
        numero_interior: req.body.numero_interior,
        colonia: req.body.colonia,
        municipio: req.body.municipio,
        estado: req.body.estado,
        pais: req.body.pais || 'México',
        codigo_postal: req.body.codigo_postal
      },

      // IMPORTANTE: Todo lo exclusivo del participante va aquí dentro
      datos_especificos: {
        
        // 1. Documentos (Usamos las URLs de Cloudinary, NO los paths locales)
        documentos: {
          permiso_tutor: urlsDocumentos.permiso_tutor,
          ine_tutor: urlsDocumentos.ine_tutor,
          acta_nacimiento: urlsDocumentos.acta_nacimiento,
          boleta_calificacion: urlsDocumentos.boleta_calificacion,
          RUA: urlsDocumentos.RUA
        },

        // 2. Datos del Tutor
        datos_tutor: {
          nombre_completo: req.body.datos_tutor_nombre_completo,
          telefono: req.body.datos_tutor_telefono,
          correo: req.body.datos_tutor_correo,
          parentesco: req.body.datos_tutor_parentesco
        },

        // 3. Categoría
        categoria: {
          id_categoria: req.body.id_categoria
        },
        
        // Inicializamos estadísticas en 0 si es necesario
        estadisticas_generales: {
            goles: 0,
            tarjetas_amarillas: 0,
            tarjetas_rojas: 0,
            partidos_jugados: 0
        }
      }
    };

    console.log('📤 Body Final para registrarUsuario:', JSON.stringify(req.body, null, 2));

    // 3. Llamar a la función genérica de registro
    // Esta función guardará el objeto req.body que acabamos de construir
    await registrarUsuario(req, res);

  } catch (error: any) {
    console.error('❌ Error en registrarParticipante:', error);
    res.status(500).json({
      success: false,
      message: 'Error al procesar datos del participante',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};;

export const registrarEntrenador = async (req: Request, res: Response): Promise<void> => {
  req.params.tipo = 'entrenador';
  await registrarUsuario(req, res);
};

export const registrarArbitro = async (req: Request, res: Response): Promise<void> => {
  req.params.tipo = 'arbitro';
  await registrarUsuario(req, res);
};