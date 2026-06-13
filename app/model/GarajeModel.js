import { connection } from "../database/connection.js";
export class GarajeModel {
    static routeName = 'garaje';
    static async getAll({ page, limit }) {
        const limitInt = parseInt(limit, 10) || 5;
        const offsetInt = ((parseInt(page, 10) || 1) - 1) * limitInt;
        const [rows] = await connection.execute(
            `SELECT * FROM garaje LIMIT ${limitInt} OFFSET ${offsetInt}`
        );

        const [[{ total }]] = await connection.execute(
            'SELECT COUNT(*) AS total FROM garaje'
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
            `SELECT * FROM garaje 
         WHERE nombre LIKE ? OR ubicacion LIKE ?
         LIMIT ${limitInt} OFFSET ${offsetInt}`,
            [searchTerm, searchTerm]
        );
        const [[{ total }]] = await connection.execute(
            `SELECT COUNT(*) AS total 
         FROM garaje 
         WHERE nombre LIKE ? OR ubicacion LIKE ?`,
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
        const {
            nombre, ubicacion
        } = input
        try {
            await connection.query(
                'Insert into garaje (nombre,ubicacion) values(?,?)', [nombre, ubicacion]
            )
            return true
        } catch (error) {
            console.log(error)
            return false
        }
    }
    static async update({ input, id }) {
        const {
            nombre, ubicacion
        } = input
        try {
            await connection.query(
                'UPDATE garaje set nombre=?,ubicacion=? where garaje_id=?'
                , [nombre, ubicacion, id]
            )
            return true
        } catch (error) {
            console.log(error)
            return false
        }
    }
    static async delete(id) {
        const [exits] = await connection.execute('Select garaje_id FROM garaje where garaje_id=?', [id]);

        if (exits[0]) {
            try {
                await connection.execute('DELETE FROM garaje where garaje_id=?', [id]);
                return true
            } catch (err) {
                return false
            }
        } else return false
    }
    static async finbById(id) {
        const [rows] = await connection.execute(
            'Select * from garaje where garaje_id=?', [id]
        )
        return rows[0]
    }
}