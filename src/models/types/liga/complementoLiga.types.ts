import { Types } from "mongoose";
export interface IRespuestaGenerada {
    success: boolean;
    data: {
        categorias: ICategoriaConEquiposReducida[];
        canchas: ICanchaReducida[];
        arbitros: IArbitroReducido[];
        info_liga: {
            _id: Types.ObjectId;
            nombre_liga: string;
            estado: string;
        } | null;
    };
    message: string;
    errores: Array<{
        tipo: string;
        mensaje: string;
        datos: any;
    }>;
}


// En getLigaComplemento.service.ts o en un archivo separado de tipos
export interface IEquipoReducido {
    _id: Types.ObjectId;
    nombre_equipo: string;
    logo_equipo?: string;
    clave_organizacion: string;
    estado: string;
}

export interface IArbitroReducido {
    _id: Types.ObjectId;
    id_usuario: string;
    nombre_completo: string;
    datos_especificos: {
        numero_licencia: string;
        especializaciones: string[];
        nivel: string;
    };
}

export interface ICanchaReducida {
    _id: Types.ObjectId;
    numero_cancha: number;
    deporte: string;
    material: string;
    caracteristicas: {
        medidas: string;
        techada: boolean;
        iluminacion: boolean;
    };
    precio_por_turno: number;
    complejo: string;
}

export interface ICategoriaConEquiposReducida {
    _id: Types.ObjectId;
    nombre_categoria: string;
    codigo_categoria: string;
    equipos: IEquipoReducido[];  // Usamos la versión reducida
}