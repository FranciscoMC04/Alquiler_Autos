import z from 'zod'

const loginSchema = z.object({
    username: z.string().min(1, 'El usuario es obligatorio'),
    password: z.string().min(1, 'La contraseña es obligatoria')
})

export function validateLogin(object) {
    return loginSchema.safeParse(object)
}
