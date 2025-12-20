// services/usuario/participante/update/PutParticipanteService.ts
import { Types } from 'mongoose'; 
import bcrypt from 'bcrypt';
import Usuario, { IUsuario } from '../../../../models/BD/Usuario.model';
import ParticipanteValidator from '../../validators/ParticipanteValidator';
import { CategoriaAutoService } from '../../../categoria/get/findCategoriaAuto.service';

class PutParticipanteService {

  async encriptarContraseña(contraseña: string): Promise<string> {
    const saltRounds = 12;
    return await bcrypt.hash(contraseña, saltRounds);
  }

  async obtenerParticipantePorId(identificador: string): Promise<IUsuario | null> {
    return await Usuario.findOne({
      tipo: 'participante',
      $or: [
        { id_usuario: identificador }
      ]
    });
  }

  async actualizarParticipante(
    identificador: string,
    datos: any
  ): Promise<IUsuario | null> {

    const validacion = ParticipanteValidator.validarActualizacionParticipante(datos);
    if (!validacion.valido) {
      throw new Error(validacion.errores?.join(', '));
    }

    const usuario = await this.obtenerParticipantePorId(identificador);
    if (!usuario) {
      throw new Error('Participante no encontrado');
    }

    const nuevoCorreo = datos.datos_personales?.correo;
    if (nuevoCorreo !== undefined && nuevoCorreo !== usuario.datos_personales.correo) {
      const correoExiste = await Usuario.findOne({
        'datos_personales.correo': nuevoCorreo,
        _id: { $ne: usuario._id }
      });

      if (correoExiste) {
        throw new Error('Ya existe un usuario con ese correo');
      }
    }

    if (datos.datos_personales?.contraseña) {
      datos.datos_personales.contraseña = await this.encriptarContraseña(
        datos.datos_personales.contraseña
      );
    }

    // VALIDACIÓN DE CATEGORÍA SI CAMBIA EDAD O SEXO
    const cambiaEdadOSexo = datos.datos_personales?.fecha_nacimiento || 
                            datos.datos_personales?.sexo ||
                            datos.categoria?.id_categoria;
    
    if (cambiaEdadOSexo) {
      console.log('🔍 Detectado cambio en edad/sexo/categoría, validando...');
      
      // Construir datos completos para validación
      const datosCompletosParaValidacion = {
        datos_personales: {
          ...usuario.datos_personales,
          ...datos.datos_personales
        },
        categoria: datos.categoria || usuario.datos_especificos?.categoria
      };
      
      // BUSCAR CATEGORÍA CORRECTA AUTOMÁTICAMENTE
      const categoriaCorrecta = await CategoriaAutoService.encontrarCategoriaAuto(
        datosCompletosParaValidacion
      );
      
      if (categoriaCorrecta) {
        console.log('✅ Categoría automática encontrada:', categoriaCorrecta.nombre_categoria);
        datos.categoria = {
          id_categoria: categoriaCorrecta.id_categoria,
          nombre_categoria: categoriaCorrecta.nombre_categoria
        };
        datosCompletosParaValidacion.categoria = categoriaCorrecta;
      }
      
      // NORMALIZAR SEXO PARA VALIDACIÓN
      const sexoOriginal = datosCompletosParaValidacion.datos_personales.sexo;
      let sexoNormalizado: string;
      
      if (sexoOriginal === 'H') {
        sexoNormalizado = 'masculino';
      } else if (sexoOriginal === 'M' || sexoOriginal === 'F') {
        sexoNormalizado = 'femenino';
      } else {
        sexoNormalizado = sexoOriginal;
      }
      
      // Crear copia con sexo normalizado SOLO para validación
      const datosParaValidacion = {
        ...datosCompletosParaValidacion,
        datos_personales: {
          ...datosCompletosParaValidacion.datos_personales,
          sexo: sexoNormalizado
        }
      };
      
      console.log('🔍 Validando con sexo normalizado:', sexoNormalizado);
      
      const validacionCategoria = await ParticipanteValidator.validarActualizacionConCategoria(
        datosParaValidacion,
        usuario
      );
      
      if (!validacionCategoria.valido) {
        throw new Error(validacionCategoria.errores?.join(' | '));
      }
    }

    // VALIDACIÓN DE CURP
    if (this.debeValidarCURP(datos.datos_personales)) {
      const datosCompletos = this.obtenerDatosCompletosParaCURP(datos.datos_personales, usuario);
      const curpParaValidar = datos.datos_personales?.curp || usuario.datos_personales.curp;
      
      const validacionCURP = ParticipanteValidator.validarCURPCompleto(
        curpParaValidar,
        datosCompletos.nombre,
        datosCompletos.apellido_p,
        datosCompletos.apellido_m,
        datosCompletos.fecha_nacimiento,
        datosCompletos.sexo 
      );

      if (!validacionCURP.valido) {
        throw new Error(`CURP inválido: ${validacionCURP.errores?.join(', ')}`);
      }
    }

    // 🆕 CONVERTIR id_categoria A ObjectId ANTES DE CONSTRUIR ACTUALIZACIÓN
    if (datos.categoria?.id_categoria) {
      if (typeof datos.categoria.id_categoria === 'string') {
        console.log('🔄 Convirtiendo id_categoria de string a ObjectId');
        datos.categoria.id_categoria = new Types.ObjectId(datos.categoria.id_categoria);
      }
    }

    const actualizacion = this.construirActualizacion(datos);
    
    console.log('🔍 Actualización final:', JSON.stringify(actualizacion, null, 2));

    const usuarioActualizado = await Usuario.findByIdAndUpdate(
      usuario._id,
      { $set: actualizacion },
      { new: true, runValidators: true }
    );

    return usuarioActualizado;
  }

  private debeValidarCURP(datosPersonales: any): boolean {
    return !!(
      datosPersonales?.curp ||
      datosPersonales?.nombre ||
      datosPersonales?.apellido_p ||
      datosPersonales?.apellido_m ||
      datosPersonales?.fecha_nacimiento ||
      datosPersonales?.sexo
    );
  }

  private obtenerDatosCompletosParaCURP(datosPersonales: any, usuario: IUsuario) {
    console.log('🔍 DEBUG CURP - datosPersonales recibidos:', datosPersonales);
    
    let fechaNacimiento: Date;
    
    if (datosPersonales?.fecha_nacimiento) {
      if (datosPersonales.fecha_nacimiento instanceof Date) {
        fechaNacimiento = datosPersonales.fecha_nacimiento;
      } else {
        const fechaStr = datosPersonales.fecha_nacimiento.toString();
        if (fechaStr.includes('T')) {
          fechaNacimiento = new Date(fechaStr);
        } else {
          fechaNacimiento = new Date(fechaStr + 'T12:00:00');
        }
      }
    } else {
      fechaNacimiento = usuario.datos_personales.fecha_nacimiento;
    }
    
    const datosCompletos = {
      nombre: datosPersonales?.nombre || usuario.datos_personales.nombre,
      apellido_p: datosPersonales?.apellido_p || usuario.datos_personales.apellido_p,
      apellido_m: datosPersonales?.apellido_m || usuario.datos_personales.apellido_m,
      fecha_nacimiento: fechaNacimiento,
      sexo: datosPersonales?.sexo || usuario.datos_personales.sexo as 'H' | 'M'
    };
    
    console.log('🔍 DEBUG CURP - datos completos finales:', datosCompletos);
    
    return datosCompletos;
  }

  private construirActualizacion(datos: any): any {
    const actualizacion: any = {
      fecha_actualizacion: new Date()
    };

    if (datos.estado) {
      actualizacion.estado = datos.estado;
    }

    if (datos.datos_personales) {
      this.aplanarObjeto(datos.datos_personales, 'datos_personales', actualizacion);
    }

    if (datos.datos_tutor) {
      this.aplanarObjeto(datos.datos_tutor, 'datos_especificos.datos_tutor', actualizacion);
    }

    if (datos.documentos) {
      this.aplanarObjeto(datos.documentos, 'datos_especificos.documentos', actualizacion);
    }

    if (datos.categoria) {
      this.aplanarObjeto(datos.categoria, 'datos_especificos.categoria', actualizacion);
    }

    if (datos.configuracion) {
      this.aplanarObjeto(datos.configuracion, 'datos_especificos.configuracion', actualizacion);
    }

    if (datos.datos_especificos) {
      this.aplanarObjeto(datos.datos_especificos, 'datos_especificos', actualizacion);
    }
    
    this.convertirFechas(actualizacion);

    return actualizacion;
  }

  private aplanarObjeto(objeto: any, prefijo: string, resultado: any): void {
    for (const [key, value] of Object.entries(objeto)) {
      if (value !== undefined && value !== null) {
        const nuevaClave = `${prefijo}.${key}`;
        
        // 🆕 NO APLANAR ObjectIds ni Dates
        if (typeof value === 'object' && 
            !(value instanceof Date) && 
            !(value instanceof Types.ObjectId) &&
            !Array.isArray(value) && 
            Object.keys(value).length > 0) {
          this.aplanarObjeto(value, nuevaClave, resultado);
        } else {
          resultado[nuevaClave] = value;
        }
      }
    }
  }

  private convertirFechas(actualizacion: any): void {
    const camposFecha = [
      'datos_personales.fecha_nacimiento'
    ];

    for (const campo of camposFecha) {
      if (actualizacion[campo] && typeof actualizacion[campo] === 'string') {
        actualizacion[campo] = new Date(actualizacion[campo]);
      }
    }
  }

  obtenerUsuarioSinContraseña(usuario: IUsuario): any {
    const user = usuario.toObject();
    if (user.datos_personales) {
      delete user.datos_personales.contraseña;
    }
    return user;
  }
}

export default new PutParticipanteService();