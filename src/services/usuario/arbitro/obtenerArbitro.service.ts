import Usuario, { IUsuario } from '../../../models/BD/Usuario.model';
export class GetArbitroService {
static async obtenerPorId(id: string): Promise<any> {
    const arbitro = await Usuario.findOne({ id_usuario: id, tipo: 'arbitro' })
    .select('-datos_personales.contraseña').lean();

    if (!arbitro) {
        throw new Error('Árbitro no encontrado');
    }

    return arbitro;
    
}
static async obtenerPorClaveOrganizacion(clave: string): Promise<any> {
    const arbitro = await Usuario.findOne({ 
        'clave_organizacion': clave.toUpperCase(),
        tipo: 'arbitro' 
    })
    .select('-datos_personales.contraseña')
    .lean();
    if (!arbitro) {
        throw new Error('Árbitro no encontrado para esa organización');
    }
    return arbitro;
}

 static async obtenerPorCorreo(correo: string): Promise<any> {
   const arbitro = await Usuario.findOne({
      'datos_personales.correo': correo.toLowerCase(),
      tipo: 'arbitro'
    })
      .select('-datos_personales.contraseña')
      .lean();

     if (!arbitro) {
      throw new Error('Organizador no encontrado con ese correo');
     }
    return arbitro;
  }

  static async obtenerPorCURP(curp: string): Promise<any> {
    const arbitro = await Usuario.findOne({
      'datos_personales.curp': curp.toUpperCase(),
      tipo: 'arbitro'
    })
      .select('-datos_personales.contraseña')
      .lean();
      if (!arbitro) {
        throw new Error('Organizador no encontrado con ese CURP');          
      } 
    return arbitro;
}



      static async obtenerTodosLosArbitros(): Promise<any> {
        return await Usuario.find({ tipo: 'arbitro' })
          .select('-datos_personales.contraseña')
          .lean();
      }

}