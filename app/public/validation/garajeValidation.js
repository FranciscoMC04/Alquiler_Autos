import z from 'zod'
const garajeSchema = z.object({
    nombre: z.string({
        invalid_type_error: 'Nombre tipo cadena invalido ',
        required_error: 'Nombre is required'
    }),
    ubicacion: z.string({
        invalid_type_error: 'Ubicacion tipo cadena invalido ',
        required_error: 'Ubicacion is required'
    })
})
export function validateGaraje(object) {
    return garajeSchema.safeParse(object)
}