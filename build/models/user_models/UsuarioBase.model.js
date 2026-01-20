"use strict";
// models/UsuarioBase.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsuarioBase = void 0;
class UsuarioBase {
    constructor(datos) {
        this.tipo = this.constructor.name.toLowerCase();
        this.clave_organizacion = datos.clave_organizacion;
        this.id_usuario = datos.id_usuario;
        this.datos_personales = this.mapearDatosPersonales(datos);
        this.configuracion = this.mapearConfiguracion(datos.configuracion);
        this.estado = datos.estado || 'activo';
        this.fecha_creacion = new Date();
        this.configuracion_seguridad = this.mapearConfiguracionSeguridad(datos.configuracion_seguridad);
        this.fecha_actualizacion = new Date();
    }
    mapearDatosPersonales(datos) {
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
    mapearConfiguracionSeguridad(configuracion) {
        return {
            // Si viene true (del servicio), se queda true. Si no viene, default false.
            debe_cambiar_contraseña: configuracion?.debe_cambiar_contraseña ?? false,
            ultima_actualizacion_pass: configuracion?.ultima_actualizacion_pass || new Date()
        };
    }
    mapearConfiguracion(configuracion) {
        return {
            notificaciones_email: configuracion?.notificaciones_email ?? true,
            tema_oscuro: configuracion?.tema_oscuro ?? false,
            idioma: configuracion?.idioma ?? 'es'
        };
    }
    generarEstadisticasDefault() {
        const ahora = new Date();
        return {
            fecha_registro: ahora,
            ultimo_acceso: undefined,
            total_sesiones: 0,
            actividad_reciente: false,
            reputacion: 0
        };
    }
}
exports.UsuarioBase = UsuarioBase;
