// services/usuario/entrenador/actualizarEntrenador.service.ts
import { Types } from 'mongoose';
import bcrypt from 'bcrypt';
import Usuario, { IUsuario } from '../../../models/BD/Usuario.model';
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

    console.log('🔍 SERVICIO - Datos recibidos:', JSON.stringify(datos, null, 2));

    const usuario = await this.obtenerEntrenadorPorId(identificador);
    if (!usuario) {
      throw new Error('Entrenador no encontrado');
    }

    console.log('✅ Usuario encontrado:', usuario.id_usuario);

    // Validar solo si vienen datos personales específicos
    if (datos.datos_personales) {
      // Validaciones básicas solo para los campos que vienen
      if (datos.datos_personales.correo) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(datos.datos_personales.correo)) {
          throw new Error('El formato del correo no es válido');
        }
      }
      
      if (datos.datos_personales.sexo) {
        if (!['H', 'M', 'F'].includes(datos.datos_personales.sexo)) {
          throw new Error('El sexo debe ser H, M o F');
        }
      }
    }

    // Validar correo único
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

    // Encriptar contraseña si se proporciona
    if (datos.datos_personales?.contraseña) {
      datos.datos_personales.contraseña = await this.encriptarContraseña(
        datos.datos_personales.contraseña
      );
    }

    // Validar CURP si hay cambios relevantes
    if (this.debeValidarCURP(datos.datos_personales)) {
      const datosCompletos = this.obtenerDatosCompletosParaCURP(datos.datos_personales, usuario);
      const curpParaValidar = datos.datos_personales?.curp || usuario.datos_personales.curp;
      
      // Solo validar CURP si EntrenadorValidator tiene este método
      if (typeof EntrenadorValidator.validarCURPCompleto === 'function') {
        const validacionCURP = EntrenadorValidator.validarCURPCompleto(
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
    }

    // Convertir IDs de equipos a ObjectId si existen
    if (datos.equipos_asignados && Array.isArray(datos.equipos_asignados)) {
      datos.equipos_asignados = datos.equipos_asignados.map((id: any) => 
        typeof id === 'string' ? new Types.ObjectId(id) : id
      );
    }

    const actualizacion = this.construirActualizacion(datos);
    
    console.log('🔍 Actualización construida:', JSON.stringify(actualizacion, null, 2));

    const usuarioActualizado = await Usuario.findByIdAndUpdate(
      usuario._id,
      { $set: actualizacion },
      { new: true, runValidators: true }
    );

    console.log('✅ Usuario actualizado:', usuarioActualizado ? 'SI' : 'NO');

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

    if (datos.configuracion) {
      this.aplanarObjeto(datos.configuracion, 'configuracion', actualizacion);
    }

    if (datos.certificaciones) {
      this.aplanarObjeto(datos.certificaciones, 'datos_especificos.certificaciones', actualizacion);
    }

    if (datos.equipos_asignados) {
      actualizacion['datos_especificos.equipos_asignados'] = datos.equipos_asignados;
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
        
        // NO APLANAR ObjectIds, Dates ni Arrays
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

export default new PutEntrenadorService();