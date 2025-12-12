"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ParticipanteValidator = void 0;
const getCategoria_service_1 = __importDefault(require("../../../services/categoria/get/getCategoria.service"));
class ParticipanteValidator {
    validarDatosParticipante(datos) {
        const errores = [];
        // Validar documentos
        this.validarDocumentos(datos.documentos, errores);
        // Validar datos del tutor
        this.validarDatosTutor(datos.datos_tutor, errores);
        // Validar categoría (solo formato)
        this.validarFormatoCategoria(datos.categoria, errores);
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    validarDocumentos(documentos, errores) {
        if (!documentos) {
            errores.push('Los documentos son requeridos');
            return;
        }
        const documentosObligatorios = [
            { campo: 'acta_nacimiento', nombre: 'Acta de nacimiento' },
            { campo: 'permiso_tutor', nombre: 'Permiso del tutor' },
            { campo: 'ine_tutor', nombre: 'INE del tutor' }
        ];
        documentosObligatorios.forEach(doc => {
            if (!documentos[doc.campo]) {
                errores.push(`${doc.nombre} es requerido`);
            }
        });
    }
    validarDatosTutor(datos_tutor, errores) {
        if (!datos_tutor) {
            errores.push('Los datos del tutor son requeridos');
            return;
        }
        if (!datos_tutor.nombre_completo || datos_tutor.nombre_completo.trim().length < 5) {
            errores.push('El nombre completo del tutor es requerido (mínimo 5 caracteres)');
        }
        if (!datos_tutor.telefono) {
            errores.push('El teléfono del tutor es requerido');
        }
        else if (!/^[0-9]{10}$/.test(datos_tutor.telefono)) {
            errores.push('El teléfono del tutor debe tener 10 dígitos');
        }
        if (!datos_tutor.correo) {
            errores.push('El correo del tutor es requerido');
        }
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos_tutor.correo)) {
            errores.push('El correo del tutor no es válido');
        }
        const parentescosValidos = ['padre', 'madre', 'tutor_legal', 'abuelo', 'abuela', 'tio', 'tia', 'otro'];
        if (!datos_tutor.parentesco) {
            errores.push('El parentesco es requerido');
        }
        else if (!parentescosValidos.includes(datos_tutor.parentesco)) {
            errores.push(`Parentesco inválido. Debe ser uno de: ${parentescosValidos.join(', ')}`);
        }
    }
    validarFormatoCategoria(categoria, errores) {
        if (!categoria) {
            errores.push('La categoría es requerida');
            return;
        }
        if (!categoria.id_categoria) {
            errores.push('El ID de categoría es requerido');
        }
        if (categoria.id_categoria && !this.esObjectIdValido(categoria.id_categoria)) {
            errores.push('El ID de categoría no es válido');
        }
    }
    /**
     * 🆕 Validación completa con categoría (se llama DESPUÉS de validaciones básicas)
     */
    async validarConCategoria(datos) {
        const errores = [];
        try {
            const edad = this.calcularEdad(new Date(datos.datos_personales.fecha_nacimiento));
            const genero = datos.datos_personales.genero;
            const id_categoria = datos.categoria.id_categoria;
            // Validar edad básica (5-18 años)
            if (edad < 5) {
                errores.push('El participante debe tener al menos 5 años');
            }
            // Validación completa usando CategoriaService
            const validacion = await getCategoria_service_1.default.validarParticipanteCategoria(id_categoria, edad, genero);
            if (!validacion.valido && validacion.errores) {
                errores.push(...validacion.errores);
            }
            return {
                valido: errores.length === 0,
                errores: errores.length > 0 ? errores : undefined,
                data: validacion.categoria // Retornar la categoría
            };
        }
        catch (error) {
            return {
                valido: false,
                errores: [error.message || 'Error al validar la categoría']
            };
        }
    }
    calcularEdad(fechaNacimiento) {
        const hoy = new Date();
        let edad = hoy.getFullYear() - fechaNacimiento.getFullYear();
        const mes = hoy.getMonth() - fechaNacimiento.getMonth();
        if (mes < 0 || (mes === 0 && hoy.getDate() < fechaNacimiento.getDate())) {
            edad--;
        }
        return edad;
    }
    esObjectIdValido(id) {
        return /^[0-9a-fA-F]{24}$/.test(id);
    }
}
exports.ParticipanteValidator = ParticipanteValidator;
exports.default = new ParticipanteValidator();
