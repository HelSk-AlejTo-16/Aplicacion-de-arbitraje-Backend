import { generarContraseniaTemporal } from './generators/ContraseniaGenerador';
// services/usuario/UsuarioService.ts
import bcrypt from 'bcrypt';
import { UsuarioFactory } from '../../../factories/user_factory/UsuarioFactory.factory';
import Usuario, { IUsuario } from '../../../models/BD/Usuario.model';
import { CrearUsuarioInput, TipoUsuario } from '../types/UsuarioTypes';
import UsuarioValidator from '../validators/UsuarioValidator';
import OrganizadorValidator from '../validators/OrganizadorValidator';
import ParticipanteValidator from '../validators/ParticipanteValidator';
import EntrenadorValidator from '../validators/EntrenadorValidator';
import ArbitroValidator from '../validators/ArbitroValidator';
import IdentificadorGenerator from './generators/IdentificadorGenerator';
import EmailService from '../../passwordRecovery/Email.service';
import ObservadorValidator from '../validators/ObservadorValidator';
import { CategoriaAutoService } from '../../categoria/get/findCategoriaAuto.service';

class UsuarioService {
    /**
     * Método principal para crear cualquier tipo de usuario
     */
    async crearUsuario(input: CrearUsuarioInput): Promise<IUsuario> {
        const { tipo, datos } = input;

        // 1. Validaciones comunes
        await this.validarDatosComunes(datos);

        // 2. Validaciones específicas
        console.log(datos);
        this.validarDatosEspecificos(tipo, datos);

        // 3. Generar identificador
        var identificador = await IdentificadorGenerator.generar(tipo, datos);

        var clave_organizacion;
        if (tipo == "organizador") {
            clave_organizacion = identificador;
        } else {
            clave_organizacion = datos.clave_organizacion;
        }

        //Generación de contraseña temporal

        //Generación de la contraseña temporal en texto plano para mandarla por correo
        const passwordTemporal = generarContraseniaTemporal();


        // Asignamos la contraseña plana a los datos para que prepararDatos la encripte
        if (!datos.datos_personales) datos.datos_personales = {};
        datos.datos_personales.contraseña = passwordTemporal;
        // ------------------------------------------------


        // 4. Preparar datos
        const datosPreparados = await this.prepararDatos(tipo, datos, clave_organizacion, identificador);
// 🔍 AGREGA ESTOS LOGS AQUÍ
console.log('🔍 ========== DATOS PREPARADOS COMPLETOS ==========');
console.log(JSON.stringify(datosPreparados, null, 2));
console.log('🔍 ================================================');
        // 5. Crear y guardar usuario

        const usuarioGuardado = await this.guardarUsuario(tipo, datosPreparados);
        try {
            await EmailService.enviarCorreoBienvenida(
                datos.datos_personales.correo,
                datos.datos_personales.nombre,
                passwordTemporal
            );


            console.log(`📧 (Simulacro) Correo enviado a ${datos.datos_personales.correo} con la clave.`);

        } catch (error) {
            console.error('❌ Error enviando correo de bienvenida:', error);
        }

        return usuarioGuardado;
    }
    /**
     * 🆕 Validaciones adicionales específicas para participantes
     */
    private async validarParticipanteAdicional(datos: any): Promise<void> {
        // Validación completa con categoría (edad + género + categoría activa)
        const validacionCategoria = await ParticipanteValidator.validarConCategoria(datos);

        if (!validacionCategoria.valido) {
            throw new Error(validacionCategoria.errores?.join(' | '));
        }

        // Guardar la categoría completa para usarla después
        if (validacionCategoria.data) {
            datos.categoria.nombre_categoria = validacionCategoria.data.nombre_categoria;
            datos.categoria.codigo_categoria = validacionCategoria.data.codigo_categoria;
        }
    }

    /**
     * Validaciones comunes a todos los usuarios
     */
    private async validarDatosComunes(datos: any): Promise<void> {
        const { datos_personales } = datos;

        // Validar datos personales
        const validacionPersonales = UsuarioValidator.validarDatosPersonales(datos_personales);
        if (!validacionPersonales.valido) {
            throw new Error(validacionPersonales.errores?.join(', '));
        }

        // Verificar existencia
        await this.verificarExistencia(datos_personales.correo, datos_personales.curp);
    }

    /**
     * Validaciones específicas por tipo
     */
    private validarDatosEspecificos(tipo: TipoUsuario, datos: any): void {
        let validacion: any;

        switch (tipo) {
            case 'organizador':
                validacion = OrganizadorValidator.validarDatosOrganizador(datos);
                break;
            case 'participante':
                validacion = ParticipanteValidator.validarDatosParticipante(datos);
                break;
            case 'entrenador':
                validacion = EntrenadorValidator.validarDatosEntrenador(datos);
                break;
            case 'arbitro':
                validacion = ArbitroValidator.validarDatosArbitro(datos);
                break;
            case 'observador':
                validacion = ObservadorValidator.validarDatosObservador(datos);
                break;
            default:
                throw new Error(`Tipo de usuario no válido: ${tipo}`);
        }
        if (!validacion.valido) {
            throw new Error(validacion.errores?.join(', '));
        }
    }

    /**
     * Preparar datos para el factory
     */
    private async prepararDatos(tipo: TipoUsuario, datos: any, clave_organizacion: string, identificador: string): Promise<any> {
        const contraseñaEncriptada = datos.datos_personales.contraseña
            ? await this.encriptarContraseña(datos.datos_personales.contraseña)
            : undefined;
   const datosEspecificos = await this.obtenerDatosEspecificos(tipo, datos);
        return {
            clave_organizacion: clave_organizacion,
            id_usuario: identificador,
            datos_personales: {
                ...datos.datos_personales,
                contraseña: contraseñaEncriptada,
                fecha_nacimiento: new Date(datos.datos_personales.fecha_nacimiento),
                ...(datos.datos_personales.lugar_residencia && {
                    lugar_residencia: datos.datos_personales.lugar_residencia
                })
            },
            configuracion_seguridad: {
                debe_cambiar_contraseña: true,
                ultima_actualizacion_pass: new Date()
            },
            ...datosEspecificos,
            estado: 'activo'
        };
    }

    /**
     * Obtener datos específicos según el tipo
     */
    private async obtenerDatosEspecificos(tipo: TipoUsuario, datos: any): Promise<any> {
        console.log('🔍 obtenerDatosEspecificos - TIPO:', tipo);
    console.log('🔍 obtenerDatosEspecificos - datos.documentos:', datos.documentos);
    console.log('🔍 obtenerDatosEspecificos - datos.datos_tutor:', datos.datos_tutor);
    console.log('🔍 obtenerDatosEspecificos - datos.categoria:', datos.categoria);
       
        const mapeos: { [key in TipoUsuario]: any } = {
            organizador: {
                datos_organizacion: datos.datos_organizacion,
                configuracion: datos.configuracion,
                ine: datos.datos_personales.ine
            },
          participante: {
            documentos: datos.documentos,
            datos_tutor: datos.datos_tutor,
            categoria: await CategoriaAutoService.encontrarCategoriaAuto(datos),
            estadisticas_generales: {
                total_partidos_jugados: 0,
                total_goles: 0,
                total_asistencias: 0,
                total_faltas: 0,
                total_tarjetas_amarillas: 0,
                total_tarjetas_rojas: 0,
                minutos_jugados: 0
            },
            estadisticas_por_equipo: [],
            historial_numeros: [],
            estado: 'activo'
        },
            entrenador: {
                certificaciones: datos.certificaciones,
                equipos_asignados: datos.equipos_asignados || []
            },
            arbitro: {
                numero_licencia: datos.numero_licencia,
                estadisticas: datos.estadisticas || this.getEstadisticasArbitroDefault(),
                documento_arbitro: datos.documento_arbitro || datos.datos_especificos?.documento_arbitro,
                disponible: datos.disponible !== undefined ? datos.disponible : true
            },
            observador: {}
        };
        const resultado = mapeos[tipo];
         console.log('🔍 obtenerDatosEspecificos - RETORNANDO:', JSON.stringify(resultado, null, 2));
        return mapeos[tipo];
    }


    /**
     * Guardar usuario en la base de datos
     */
    private async guardarUsuario(tipo: TipoUsuario, datosPreparados: any): Promise<IUsuario> {
        const usuarioData = UsuarioFactory.crearUsuario(tipo, datosPreparados);
        const nuevoUsuario = new Usuario(usuarioData);
        return await nuevoUsuario.save();
    }

    /**
     * Métodos auxiliares
     */
    private getEstadisticasArbitroDefault() {
        return {
            partidos_arbitrados: 0,
            valoracion_promedio: 0,
            años_experiencia: 0
        };
    }

    async encriptarContraseña(contraseña: string): Promise<string> {
        const saltRounds = 12;
        return await bcrypt.hash(contraseña, saltRounds);
    }

    async verificarExistencia(correo?: string, curp?: string): Promise<void> {
        if (!correo && !curp) return;

        const condiciones: any[] = [];
        if (correo) condiciones.push({ 'datos_personales.correo': correo });
        if (curp) condiciones.push({ 'datos_personales.curp': curp });

        const usuarioExistente = await Usuario.findOne({
            $or: condiciones
        });

        if (usuarioExistente) {
            if (usuarioExistente.datos_personales.correo === correo) {
                throw new Error('Ya existe un usuario con ese correo');
            }
            if (usuarioExistente.datos_personales.curp === curp) {
                throw new Error('Ya existe un usuario con ese CURP');
            }
        }
    }

    /**
     * Obtener usuario sin contraseña
     */
    obtenerUsuarioSinContraseña(usuario: IUsuario) {
        const user = usuario.toObject();
        delete user.datos_personales.contraseña;
        return user;
    }
}

export default new UsuarioService();