import Usuario, { IUsuario } from '../../../models/BD/Usuario.model';
export class GetObservadorService {
  static async obtenerPorId(id: string): Promise<any> {
    const observador = await Usuario.findOne({ id_usuario: id, tipo: 'observador' })
      .select('-datos_personales.contraseña').lean();

    if (!observador) {
      throw new Error('Árbitro no encontrado');
    }

    return observador;

  }
  static async obtenerPorClaveOrganizacion(clave: string): Promise<any> {
    const observador = await Usuario.find({
      'clave_organizacion': clave.toUpperCase(),
      tipo: 'observador'
    })
      .select('-datos_personales.contraseña')
      .lean();
    if (!observador) {
      throw new Error('Árbitro no encontrado para esa organización');
    }
    return observador;
  }

  static async obtenerPorCorreo(correo: string): Promise<any> {
    const observador = await Usuario.findOne({
      'datos_personales.correo': correo.toLowerCase(),
      tipo: 'observador'
    })
      .select('-datos_personales.contraseña')
      .lean();

    if (!observador) {
      throw new Error('Organizador no encontrado con ese correo');
    }
    return observador;
  }

  static async obtenerPorCURP(curp: string): Promise<any> {
    const observador = await Usuario.findOne({
      'datos_personales.curp': curp.toUpperCase(),
      tipo: 'observador'
    })
      .select('-datos_personales.contraseña')
      .lean();
    if (!observador) {
      throw new Error('Organizador no encontrado con ese CURP');
    }
    return observador;
  }



  static async obtenerTodosLosObservadores(): Promise<any> {
    return await Usuario.find({ tipo: 'observador' })
      .select('-datos_personales.contraseña')
      .lean();
  }

}