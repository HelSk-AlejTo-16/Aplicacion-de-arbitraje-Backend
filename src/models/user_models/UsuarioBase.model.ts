// models/UsuarioBase.ts

export abstract class UsuarioBase {
  tipo: 'organizador' | 'participante' | 'entrenador' | 'arbitro'| 'observador';
  clave_organizacion: string;
  id_usuario: string;
  datos_personales: {
    nombre: string;
    apellido_p: string;
    apellido_m: string;
    fecha_nacimiento: Date;
    curp: string;
    correo?: string;
    contraseña?: string;
    telefono?: string;
    sexo?: 'M' | 'F' | 'H';
    foto?: string;
    lugar_nacimiento?: string;
    lugar_residencia?: {
      cp?: string;
      calle?: string;
      colonia?: string;
      municipio: string;
      estado: string;
      pais: string;
    };
  };
  configuracion: {
    notificaciones_email: boolean;
    tema_oscuro: boolean;
    idioma: string;
  };
  configuracion_seguridad: {
    debe_cambiar_contraseña: boolean;
    ultima_actualizacion_pass: Date;
  };

  estado: 'activo' | 'inactivo' | 'suspendido';
  fecha_creacion: Date;
  fecha_actualizacion: Date;

  constructor(datos: any) {
    this.tipo = this.constructor.name.toLowerCase() as any;
    this.clave_organizacion = datos.clave_organizacion;
    this.id_usuario = datos.id_usuario;
    this.datos_personales = this.mapearDatosPersonales(datos);
    this.configuracion = this.mapearConfiguracion(datos.configuracion);
    this.estado = datos.estado || 'activo';
    this.fecha_creacion = new Date();
   this.configuracion_seguridad = this.mapearConfiguracionSeguridad(datos.configuracion_seguridad);
    this.fecha_actualizacion = new Date();
  }

  protected mapearDatosPersonales(datos: any) {
    return {
      nombre: datos.datos_personales?.nombre || datos.nombre,
      apellido_p: datos.datos_personales?.apellido_p || datos.apellido_p,
      apellido_m: datos.datos_personales?.apellido_m || datos.apellido_m,
      fecha_nacimiento: datos.datos_personales?.fecha_nacimiento || datos.fecha_nacimiento,
      curp: datos.datos_personales?.curp || datos.curp,
      correo: datos.datos_personales?.correo || datos.correo,
      contraseña: datos.datos_personales?.contraseña || datos.contraseña,
      telefono: datos.datos_personales?.telefono || datos.telefono,
      sexo: datos.datos_personales?.sexo || datos.sexo,
      foto: datos.datos_personales?.foto || datos.foto_participante,
      lugar_nacimiento: datos.datos_personales?.lugar_nacimiento || datos.lugar_nacimiento,
      lugar_residencia: datos.datos_personales?.lugar_residencia || datos.lugar_residencia
    };
  }
protected mapearConfiguracionSeguridad(configuracion: any) {
    return {
      // Si viene true (del servicio), se queda true. Si no viene, default false.
      debe_cambiar_contraseña: configuracion?.debe_cambiar_contraseña ?? false,
      ultima_actualizacion_pass: configuracion?.ultima_actualizacion_pass || new Date()
    };
  }
  protected mapearConfiguracion(configuracion: any) {
    return {
      notificaciones_email: configuracion?.notificaciones_email ?? true,
      tema_oscuro: configuracion?.tema_oscuro ?? false,
      idioma: configuracion?.idioma ?? 'es'
    };
  }

  protected generarEstadisticasDefault() {
    const ahora = new Date();
    return {
      fecha_registro: ahora,
      ultimo_acceso: undefined,
      total_sesiones: 0,
      actividad_reciente: false,
      reputacion: 0
    };
  }

  // Métodos para actualizar estadísticas

  abstract getDatosEspecificos(): any;
}