import { connection } from "../database/connection.js"

export class agenciaModel {
    static routeName = 'agencia'

    static async getAll({ page, limit }) {
        const limitInt = parseInt(limit, 10) || 5;
        const offsetInt = ((parseInt(page, 10) || 1) - 1) * limitInt;
        const [rows] = await connection.execute(
            `SELECT * FROM agencia LIMIT ${limitInt} OFFSET ${offsetInt}`
        );
        const [[{ total }]] = await connection.execute(
            'SELECT COUNT(*) AS total FROM agencia'
        );
        return {
            data: rows,
            total,
            page: parseInt(page, 10),
            pages: Math.ceil(total / limitInt)
        };

    }

    static async searchPagination({ query, page, limit }) {
        const limitInt = parseInt(limit, 10) || 5;
        const offsetInt = ((parseInt(page, 10) || 1) - 1) * limitInt;
        const searchTerm = `%${query}%`;

        const [rows] = await connection.execute(
            `SELECT * FROM agencia 
                 WHERE nombre LIKE ? OR direccion LIKE ?
                 LIMIT ${limitInt} OFFSET ${offsetInt}`,
            [searchTerm, searchTerm]
        );

        const [[{ total }]] = await connection.execute(
            `SELECT COUNT(*) AS total 
         FROM agencia 
         WHERE nombre LIKE ? OR direccion LIKE ?`,
            [searchTerm, searchTerm]
        );
        return {
            data: rows,
            total,
            page: parseInt(page, 10),
            pages: Math.ceil(total / limitInt),
            search: query
        };

    }
    static async create({ input }) {
        console.log("llega", input)
        const { nombre, direccion } = input

        try {
            await connection.execute('insert into agencia(nombre,direccion) values(?,?)', [nombre, direccion])
            return true
        } catch (e) {
            console.log(e)
            return false
        }
    }
    static async update({ input, id }) {
        const {
            nombre, direccion
        } = input
        try {
            await connection.query(
                'UPDATE agencia set nombre=?,direccion=? where agencia_id=?'
                , [nombre, direccion, id]
            )
            return true
        } catch (error) {
            console.log(error)
            return false
        }
    }
    static async findById({ input }) {
        const agencia_id = input
        if (!agencia_id) return false
        const [row] = await connection.execute('SELECT * from agencia where agencia_id=?', [agencia_id])
        const agencia = row[0];
        return agencia;
    }
    static async delete(id) {
        const [exists] = await connection.execute('SELECT agencia_id FROM agencia WHERE agencia_id=?', [id])
        if (!exists[0]) return false
        try {
            await connection.execute('DELETE FROM agencia WHERE agencia_id=?', [id])
            return true
        } catch (e) {
            console.log(e)
            return false
        }
    }
}