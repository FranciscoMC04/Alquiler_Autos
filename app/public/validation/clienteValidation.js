import z from 'zod'

const clientSchema = z.object({
    dni: z.string({
        invalid_type_error: 'DNI tipo cadena invalido',
        required_error: 'DNI is required'
    }),
    nombre: z.string().min(1),
    direccion: z.string().min(1),
    telefono: z.string().min(1),
    sponsor: z.preprocess(
        (val) => (val === '' || val === undefined || val === null ? null : Number(val)),
        z.number().int().positive().nullable()
    )
})

export function validateClient(object) {
    return clientSchema.safeParse(object)
}
