import z from 'zod'

const reserva_automovilSchema = z.object({
    placa: z.string({
        invalid_type_error: 'Placa tipo cadena invalido',
        required_error: 'Placa is required'
    }),
    cliente_id: z.coerce.number().int().positive(),
    agencia_id: z.coerce.number().int().positive(),
    fecha_inicio: z.string().min(1),
    fecha_final: z.string().min(1),
    precio: z.string()
        .regex(/^\d+(\.\d{1,12})?$/, 'Debe tener como maximo 12 decimales')
        .transform((val) => parseFloat(val)),
    gasolina: z.string()
        .regex(/^\d+(\.\d{1,6})?$/, 'Debe tener como maximo 6 decimales')
        .transform((val) => parseFloat(val))
})

export function validateRAuto(object) {
    return reserva_automovilSchema.safeParse(object)
}
