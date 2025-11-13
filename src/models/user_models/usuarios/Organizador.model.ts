import { UsuarioBase } from '../UsuarioBase.model';

interface IRedesSocialesOrg {
  facebook?: string;
  twitter?: string;
  instagram?: string;
}

interface IDatosOrganizacion {
  nombre_organizacion: string;
  fecha_creacion_organizacion: Date | string;
  rfc: string;
  giro: string;
  telefono_empresa: string;
  pagina_web?: string;
  redes_sociales?: IRedesSocialesOrg;
}

export class Organizador extends UsuarioBase {

  datos_organizacion: IDatosOrganizacion;
  ine: string;

  constructor(datos: any) {
    super(datos);

    const dE = datos.datos_especificos || {};
    this.datos_organizacion = dE.datos_organizacion;
    this.ine = dE.ine;
  }

  getDatosEspecificos() {
    return {
      clave_organizacion: this.clave_organizacion,
      datos_organizacion: this.datos_organizacion,
      ine: this.ine
    };
  }
}