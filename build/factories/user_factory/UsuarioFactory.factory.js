"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsuarioFactory = void 0;
const Organizador_model_1 = require("../../models/user_models/usuarios/Organizador.model");
const Participante_model_1 = require("../../models/user_models/usuarios/Participante.model");
const Entrenador_model_1 = require("../../models/user_models/usuarios/Entrenador.model");
const Arbitro_model_1 = require("../../models/user_models/usuarios/Arbitro.model");
const Observador_1 = require("../../models/user_models/usuarios/Observador");
class UsuarioFactory {
    static crearUsuario(tipo, datos) {
        let usuario;
        switch (tipo) {
            case 'organizador':
                usuario = new Organizador_model_1.Organizador(datos);
                break;
            case 'participante':
                usuario = new Participante_model_1.Participante(datos);
                break;
            case 'entrenador':
                usuario = new Entrenador_model_1.Entrenador(datos);
                break;
            case 'arbitro':
                usuario = new Arbitro_model_1.Arbitro(datos);
                break;
            case 'observador':
                usuario = new Observador_1.Observador(datos);
                break;
            default:
                throw new Error(`Tipo de usuario no válido: ${tipo}`);
        }
        return {
            id: usuario._id, //
            tipo: usuario.tipo,
            clave_organizacion: usuario.clave_organizacion,
            id_usuario: usuario.id_usuario,
            datos_personales: usuario.datos_personales,
            datos_especificos: usuario.getDatosEspecificos(),
            estado: usuario.estado,
            fecha_creacion: usuario.fecha_creacion,
            fecha_actualizacion: usuario.fecha_actualizacion
        };
    }
    // Métodos específicos para mejor semántica
    static crearOrganizador(datos) {
        return this.crearUsuario('organizador', datos);
    }
    static crearParticipante(datos) {
        return this.crearUsuario('participante', datos);
    }
    static crearEntrenador(datos) {
        return this.crearUsuario('entrenador', datos);
    }
    static crearArbitro(datos) {
        return this.crearUsuario('arbitro', datos);
    }
    static crearObservador(datos) {
        return this.crearUsuario('observador', datos);
    }
}
exports.UsuarioFactory = UsuarioFactory;
