import { connection } from "../database/connection.js"
export class CarsModel {
    static routeName = 'cars';
    static async getAll({ page, limit }) {

        const limitInt = parseInt(limit, 10) || 5;
        const offsetInt = ((parseInt(page, 10) || 1) - 1) * limitInt;


        const [rows] = await connection.execute(
            `SELECT * FROM automovil LIMIT ${limitInt} OFFSET ${offsetInt}`
        );

        const [[{ total }]] = await connection.execute(
            'SELECT COUNT(*) AS total FROM automovil'
        );
        return {
            data: rows,
            total,
            page: parseInt(page, 10),
            pages: Math.ceil(total / limitInt)
        };
    }
    static async search({ query, page, limit }) {
        const limitInt = parseInt(limit, 10) || 5;
        const offsetInt = ((parseInt(page, 10) || 1) - 1) * limitInt;

        const searchTerm = `%${query}%`;

        const [rows] = await connection.execute(
            `SELECT * FROM automovil 
         WHERE placa LIKE ? OR modelo LIKE ?
         LIMIT ${limitInt} OFFSET ${offsetInt}`,
            [searchTerm, searchTerm]
        );

        const [[{ total }]] = await connection.execute(
            `SELECT COUNT(*) AS total 
         FROM automovil 
         WHERE placa LIKE ? OR modelo LIKE ?`,
            [searchTerm, searchTerm]
        );

        return {
            data: rows,
            total,
            page: parseInt(page, 10),
            pages: Math.ceil(total / limitInt)
        };
    }

    static async create({ input }) {

        const { placa, modelo, color, marca, garaje_id } = input
        try {
            await connection.query(
                'INSERT INTO automovil (placa,modelo,color,marca,garaje_id) values(?,?,?,?,?)', [placa, modelo, color, marca, garaje_id]
            )
        } catch (err) {
            console.log(err)
            return false
        }
        return true
    }
    static async update({ input, id }) {

        const { placa, modelo, color, marca, garaje_id } = input
        const idPl = id

        try {
            await connection.query(
                'UPDATE automovil  set placa=?, modelo=?,color=?,marca=?,garaje_id=? where placa=?', [placa, modelo, color, marca, garaje_id, idPl]
            )
        } catch (err) {
            console.log(err)
            return false
        }
        return true
    }
    static async delete(id) {
        try {
            await connection.execute('DELETE FROM automovil where placa=?', [id]);
            return true
        } catch (error) {
            return false
        }
    }
    static async getGarajes() {
        const [rows] = await connection.execute('SELECT * FROM garaje');
        return rows;
    }
    static async getGarajeID({ input }) {
        const garaje_id = input
        if (!garaje_id) return false
        const [nombreGaraje] = await connection.execute('SELECT nombre as garaje_id from garaje where garaje_id=?', [garaje_id])
        return nombreGaraje
    }
    static async findByPlaca({ input }) {
        const placa = input
        if (!placa) return false
        const [row] = await connection.execute('SELECT * from automovil where placa=?', [placa])
        const car = row[0];
        return car;
    }
}