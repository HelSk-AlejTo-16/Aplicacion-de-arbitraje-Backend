"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryDecorator = exports.BaseUserQuery = void 0;
class BaseUserQuery {
    constructor(claveOrganizacion, tipoUsuario) {
        this.query = {
            'clave_organizacion': claveOrganizacion.toUpperCase(),
            tipo: tipoUsuario
        };
    }
    build() {
        return this.query;
    }
}
exports.BaseUserQuery = BaseUserQuery;
class QueryDecorator {
    constructor(wrappee) {
        this.wrappee = wrappee;
    }
    build() {
        return this.wrappee.build();
    }
}
exports.QueryDecorator = QueryDecorator;
