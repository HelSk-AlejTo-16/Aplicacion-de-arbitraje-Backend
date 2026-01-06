import bcrypt from 'bcrypt';
import Usuario, { IUsuario } from '../../../models/BD/Usuario.model';
import ArbitroValidator from '../validators/ArbitroValidator';
import EntrenadorValidator from '../validators/EntrenadorValidator';

class PutEntrenadorService {

  async encriptarContraseña(contraseña: string): Promise<string> {
    const saltRounds = 12;
    return await bcrypt.hash(contraseña, saltRounds);
  }

  async obtenerEntrenadorPorId(identificador: string): Promise<IUsuario | null> {
    return await Usuario.findOne({
      tipo: 'entrenador',
      $or: [
        { id_usuario: identificador }
      ]
    });
  }

  async actualizarEntrenador(
    identificador: string,
    datos: any
  ): Promise<IUsuario | null> {

    const validacion = EntrenadorValidator.validarDatosEntrenador(datos);
    if (!validacion.valido) {
      throw new Error(validacion.errores?.join(', '));
    }

    const usuario = await this.obtenerEntrenadorPorId(identificador);
    if (!usuario) {
      throw new Error('Árbitro no encontrado');
    }

    const nuevoCorreo = datos.datos_personales?.correo;
          console.log(nuevoCorreo);
            console.log(usuario.datos_personales.correo);

    if (nuevoCorreo !== undefined &&
        nuevoCorreo !== usuario.datos_personales.correo) {
      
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
      
      const validacionCURP = ArbitroValidator.validarCURPCompleto(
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

    const actualizacion = this.construirActualizacion(datos);

    const usuarioActualizado = await Usuario.findByIdAndUpdate(
      usuario._id,
      { $set: actualizacion },
      { new: true, runValidators: true }
    );

    return usuarioActualizado;
  }

  private debeValidarCURP(datosPersonales: any): boolean {
    return !!(datosPersonales?.curp ||
          datosPersonales?.nombre ||
          datosPersonales?.apellido_p ||
          datosPersonales?.apellido_m ||
          datosPersonales?.fecha_nacimiento ||
          datosPersonales?.sexo);
  }

  private obtenerDatosCompletosParaCURP(datosPersonales: any, usuario: IUsuario) {
    return {
      nombre: datosPersonales?.nombre || usuario.datos_personales.nombre,
      apellido_p: datosPersonales?.apellido_p || usuario.datos_personales.apellido_p,
      apellido_m: datosPersonales?.apellido_m || usuario.datos_personales.apellido_m,
      fecha_nacimiento: datosPersonales?.fecha_nacimiento
        ? new Date(datosPersonales.fecha_nacimiento)
        : usuario.datos_personales.fecha_nacimiento,
      sexo: datosPersonales?.sexo || usuario.datos_personales.sexo as 'H' | 'M'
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
      this.aplanarObjeto(datos.datos_personales, `datos_personales`, actualizacion);
    }

    if (datos.configuracion) {
      this.aplanarObjeto(datos.configuracion, `configuracion`, actualizacion);
    }

    if (datos.datos_especificos) {
      this.aplanarObjeto(datos.datos_especificos, `datos_especificos`, actualizacion);
    }
    
    this.convertirFechas(actualizacion);

    return actualizacion;
  }

  private aplanarObjeto(objeto: any, prefijo: string, resultado: any) {
    for (const [key, value] of Object.entries(objeto)) {
      if (value !== undefined && value !== null) {
        const nuevaClave = `${prefijo}.${key}`;
        
        if (typeof value === 'object' && !(value instanceof Date) && !Array.isArray(value) && Object.keys(value).length > 0) {
          this.aplanarObjeto(value, nuevaClave, resultado);
        } else {
          resultado[nuevaClave] = value;
        }
      }
    }
  }

  private convertirFechas(actualizacion: any) {
    const camposFecha = [
      'datos_personales.fecha_nacimiento'
    ];

    for (const campo of camposFecha) {
      if (actualizacion[campo] && typeof actualizacion[campo] === 'string') {
        actualizacion[campo] = new Date(actualizacion[campo]);
      }
    }
  }

  obtenerUsuarioSinContraseña(usuario: IUsuario) {
    const user = usuario.toObject();
    if (user.datos_personales) {
      delete user.datos_personales.contraseña;
    }
    return user;
  }
}

export default new PutEntrenadorService();