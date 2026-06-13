import z from 'zod'

const agenciaSchema = z.object({
    nombre: z.string({
        invalid_type_error: 'Nombre tipo cadena invalido ',
        required_error: 'Nombre is required'
    }),
    direccion: z.string({
        invalid_type_error: 'direccion tipo cadena invalido ',
        required_error: 'direccion is required'
    })
})
export function validateAgencia(object) {
    return agenciaSchema.safeParse(object)
}