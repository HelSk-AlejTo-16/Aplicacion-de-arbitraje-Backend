"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsuarioBase = void 0;
class UsuarioBase {
    constructor(datos) {
        this.tipo = this.constructor.name.toLowerCase();
        // ✅ CORRECCIÓN: clave_organizacion debe ser string
        this.clave_organizacion = datos.clave_organizacion || 'ORG001';
        this.datos_personales = this.mapearDatosPersonales(datos);
        this.estado = datos.estado || 'activo';
        this.fecha_creacion = new Date();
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
}
exports.UsuarioBase = UsuarioBase;
