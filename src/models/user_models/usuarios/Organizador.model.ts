// models/usuarios/Organizador.ts
import { UsuarioBase } from '../UsuarioBase.model';

export class Organizador extends UsuarioBase {
  clave_organizacion: string;
  datos_organizacion: {
    nombre_organizacion: string;
    fecha_creacion_organizacion: Date;
  };
  contacto: {
    telefono_principal: string;
    telefono_emergencia?: string;
  };
  configuracion: {
    notificaciones_email: boolean;
    tema_oscuro: boolean;
    idioma: string;
  };
  ine: string;
  fecha_eliminacion?: Date;

  constructor(datos: any) {
    super(datos);
    this.clave_organizacion = datos.clave_organizacion;
    this.datos_organizacion = datos.datos_organizacion;
    this.contacto = datos.contacto;
    this.configuracion = datos.configuracion;
    this.ine = datos.ine;
    this.fecha_eliminacion = datos.fecha_eliminacion;
  }

  getDatosEspecificos() {
    return {
      clave_organizacion: this.clave_organizacion,
      datos_organizacion: this.datos_organizacion,
      contacto: this.contacto,
      configuracion: this.configuracion,
      ine: this.ine,
      fecha_eliminacion: this.fecha_eliminacion
    };
  }
}