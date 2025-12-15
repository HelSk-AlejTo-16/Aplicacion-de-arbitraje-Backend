// services/usuario/update/PutParticipanteService.ts
import bcrypt from 'bcrypt';
import Usuario, { IUsuario } from '../../../../models/BD/Usuario.model';
import ParticipanteValidator from '../../validators/ParticipanteValidator';

interface DatosCURPCompletos {
  nombre: string;
  apellido_p: string;
  apellido_m: string;
  fecha_nacimiento: Date;
  genero: 'masculino' | 'femenino';
}

class PutParticipanteService {

  async encriptarContraseña(contraseña: string): Promise<string> {
    const saltRounds = 12;
    return await bcrypt.hash(contraseña, saltRounds);
  }

  async obtenerParticipantePorId(identificador: string): Promise<IUsuario | null> {
    return await Usuario.findOne({
      tipo: 'participante',
      $or: [
        { _id: identificador },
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

    if (this.debeValidarCURP(datos.datos_personales)) {
      const datosCompletos = this.obtenerDatosCompletosParaCURP(datos.datos_personales, usuario);
      const curpParaValidar = datos.datos_personales?.curp || usuario.datos_personales.curp;
      
      const validacionCURP = ParticipanteValidator.validarCURPCompleto(
        curpParaValidar,
        datosCompletos.nombre,
        datosCompletos.apellido_p,
        datosCompletos.apellido_m,
        datosCompletos.fecha_nacimiento,
        datosCompletos.genero  // ✅ Ya no hay error
      );

      if (!validacionCURP.valido) {
        throw new Error(`CURP inválido: ${validacionCURP.errores?.join(', ')}`);
      }
    }

    const actualizacion = this.construirActualizacion(datos);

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
      datosPersonales?.sexo ||
      datosPersonales?.genero
    );
  }

 private obtenerDatosCompletosParaCURP(
  datosPersonales: any, 
  usuario: IUsuario
): DatosCURPCompletos {
  const sexo = (datosPersonales?.sexo || usuario.datos_personales.sexo) as 'H' | 'M';
  const genero: 'masculino' | 'femenino' = sexo === 'H' ? 'masculino' : 'femenino';

  // 🆕 Parsear fecha correctamente sin zona horaria
  let fechaNacimiento: Date;
  if (datosPersonales?.fecha_nacimiento) {
    // Si viene como string, parsearlo sin zona horaria
    if (typeof datosPersonales.fecha_nacimiento === 'string') {
      const [year, month, day] = datosPersonales.fecha_nacimiento.split('-').map(Number);
      fechaNacimiento = new Date(year, month - 1, day);  // mes es 0-indexed
    } else {
      fechaNacimiento = new Date(datosPersonales.fecha_nacimiento);
    }
  } else {
    fechaNacimiento = usuario.datos_personales.fecha_nacimiento;
  }

  return {
    nombre: datosPersonales?.nombre || usuario.datos_personales.nombre,
    apellido_p: datosPersonales?.apellido_p || usuario.datos_personales.apellido_p,
    apellido_m: datosPersonales?.apellido_m || usuario.datos_personales.apellido_m,
    fecha_nacimiento: fechaNacimiento,
    genero
  };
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
      this.aplanarObjeto(datos.datos_tutor, 'datos_tutor', actualizacion);
    }

    if (datos.documentos) {
      this.aplanarObjeto(datos.documentos, 'documentos', actualizacion);
    }

    if (datos.categoria) {
      this.aplanarObjeto(datos.categoria, 'categoria', actualizacion);
    }

    if (datos.configuracion) {
      this.aplanarObjeto(datos.configuracion, 'configuracion', actualizacion);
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
        
        if (typeof value === 'object' && 
            !(value instanceof Date) && 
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