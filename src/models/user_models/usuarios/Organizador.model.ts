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
  ine: string;
}

export class Organizador extends UsuarioBase {

  datos_organizacion: IDatosOrganizacion;
  

  constructor(datos: any) {
    super(datos);
   
    console.log('🔍 ORGANIZADOR CONSTRUCTOR - datos completos:', JSON.stringify(datos, null, 2));
    console.log('🔍 ORGANIZADOR CONSTRUCTOR - datos.datos_especificos:', datos.datos_especificos);
    const dE = datos.datos_especificos || {};
    this.datos_organizacion = dE.datos_organizacion;
   console.log('🔍 ORGANIZADOR CONSTRUCTOR - this.datos_organizacion:', this.datos_organizacion);
  
  
  }

  getDatosEspecificos() {
     console.log('🔍 ORGANIZADOR getDatosEspecificos() - devolviendo:', {
      clave_organizacion: this.clave_organizacion,
      datos_organizacion: this.datos_organizacion
    });
    return {
      clave_organizacion: this.clave_organizacion,
      datos_organizacion: this.datos_organizacion,
      
    };
  }
}