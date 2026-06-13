import z from 'zod'

const carsSchema = z.object({
    placa: z.string({
        invalid_type_error: 'Placa tipo cadena invalido ',
        required_error: 'Placa is required'
    }),
    modelo: z.string(),
    color: z.string(),
    marca: z.string(),
    garaje_id: z.number().int().positive()
})
export function validateCars(object) {
    return carsSchema.safeParse(object)
}