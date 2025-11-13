// services/putOrganizador/putOrganizador.service.ts
import bcrypt from 'bcrypt';
import Usuario, { IUsuario } from '../../../models/BD/Usuario.model';
import OrganizadorValidator from '../validators/OrganizadorValidator';

class PutOrganizadorService {
  async encriptarContraseña(contraseña: string): Promise<string> {
    const saltRounds = 12;
    return await bcrypt.hash(contraseña, saltRounds);
  }

  async obtenerOrganizadorPorId(identificador: string): Promise<IUsuario | null> {
    return await Usuario.findOne({
      tipo: 'organizador',
      $or: [
        { id_usuario: identificador },
        { 'datos_especificos.clave_organizacion': identificador }
      ]
    });
  }

  async actualizarOrganizador(
    identificador: string,
    datos: any
  ): Promise<IUsuario | null> {
    // 1. Validar datos (Asumimos que el Validator también fue actualizado)
    const validacion = OrganizadorValidator.validarActualizacionOrganizador(datos);
    if (!validacion.valido) {
      throw new Error(validacion.errores?.join(', '));
    }

    // 2. Buscar organizador
    const usuario = await this.obtenerOrganizadorPorId(identificador);
    if (!usuario) {
      throw new Error('Organizador no encontrado');
    }

    // 3. Verificar correo único si se está actualizando
    if (datos.datos_personales?.correo &&
      datos.datos_personales.correo !== usuario.datos_personales.correo) {
      const correoExiste = await Usuario.findOne({
        'datos_personales.correo': datos.datos_personales.correo,
        _id: { $ne: usuario._id }
      });

      if (correoExiste) {
        throw new Error('Ya existe un usuario con ese correo');
      }
    }

    // 4. Encriptar contraseña si se está actualizando
    if (datos.datos_personales?.contraseña) {
      datos.datos_personales.contraseña = await this.encriptarContraseña(
        datos.datos_personales.contraseña
      );
    }

    // 5. Validar CURP si se actualizan datos relacionados
    if (this.debeValidarCURP(datos.datos_personales)) {
      const datosCompletos = this.obtenerDatosCompletosParaCURP(datos.datos_personales, usuario);
      
      // Asumimos que el CURP a validar es el que está en la BD o uno nuevo si se envía
      const curpParaValidar = datos.datos_personales?.curp || usuario.datos_personales.curp;

      const validacionCURP = OrganizadorValidator.validarCURPCompleto(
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

    // 6. Construir y aplicar actualización
    const actualizacion = this.construirActualizacion(datos);
    const usuarioActualizado = await Usuario.findByIdAndUpdate(
      usuario._id,
      { $set: actualizacion },
      { new: true, runValidators: true }
    );

    return usuarioActualizado;
  }

  private debeValidarCURP(datosPersonales: any): boolean {
    return !!(datosPersonales?.curp || // Se valida si el CURP cambia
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

  /**
   * Construye el objeto de actualización usando dot notation de MongoDB.
   * Esto permite actualizaciones atómicas de campos anidados.
   */
  private construirActualizacion(datos: any): any {
    const actualizacion: any = {
      fecha_actualizacion: new Date()
    };

    // 1. Actualizar campos root (ej. estado)
    if (datos.estado) {
      actualizacion.estado = datos.estado;
    }

    // 2. Actualizar datos_personales (root)
    if (datos.datos_personales) {
      this.aplanarObjeto(datos.datos_personales, `datos_personales`, actualizacion);
    }

    // 3. Actualizar configuracion (root)
    if (datos.configuracion) {
      this.aplanarObjeto(datos.configuracion, `configuracion`, actualizacion);
    }

    // 4. Actualizar datos_especificos (root)
    if (datos.datos_especificos) {
      this.aplanarObjeto(datos.datos_especificos, `datos_especificos`, actualizacion);
    }
    
    // Convertir fechas string a Date si existen en las rutas
    this.convertirFechas(actualizacion);

    return actualizacion;
  }

  /**
   * Función helper para aplanar un objeto y usar dot notation.
   * Ej: { ine: "123" } con prefijo "datos_especificos" 
   * se vuelve { "datos_especificos.ine": "123" }
   */
  private aplanarObjeto(objeto: any, prefijo: string, resultado: any) {
    for (const [key, value] of Object.entries(objeto)) {
      if (value !== undefined && value !== null) {
        const nuevaClave = `${prefijo}.${key}`;
        
        // Si el valor es un objeto simple (no Date, no Array), aplanar recursivamente
        if (typeof value === 'object' && !(value instanceof Date) && !Array.isArray(value) && Object.keys(value).length > 0) {
          this.aplanarObjeto(value, nuevaClave, resultado);
        } else {
          resultado[nuevaClave] = value;
        }
      }
    }
  }

  /**
   * Busca campos de fecha conocidos y los convierte a objetos Date
   */
  private convertirFechas(actualizacion: any) {
    const camposFecha = [
      'datos_personales.fecha_nacimiento',
      'datos_especificos.datos_organizacion.fecha_creacion_organizacion'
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

export default new PutOrganizadorService();