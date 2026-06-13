export function userError(message) {
    return {
        type: 'user',
        label: 'Error del usuario',
        message
    }
}

export function systemError(message) {
    return {
        type: 'system',
        label: 'Error del sistema',
        message
    }
}

export const clientErrors = {
    sponsor_not_found: () => userError('El DNI del avalista no existe en el sistema.'),
    validation: () => userError('Revisa que todos los campos estén completos y con formato correcto.'),
    dni_duplicate: () => userError('Ese DNI ya está registrado en el sistema.'),
    sponsor_taken: () => userError('Ese avalista ya está asignado a otro cliente. Cada avalista solo puede avalar a una persona.'),
    sponsor_self: () => userError('Un cliente no puede ser avalista de sí mismo.'),
    token_expired: () => userError('El enlace de edición expiró. Vuelve al listado y edita de nuevo.'),
    not_found: () => systemError('El registro solicitado no existe.'),
    unknown: () => systemError('Ocurrió un error inesperado al guardar. Intenta de nuevo.')
}

export const carErrors = {
    validation: () => userError('Revisa que todos los campos estén completos (placa, modelo, color, marca y garaje).'),
    placa_duplicate: () => userError('Esa placa ya está registrada en otro vehículo.'),
    token_expired: () => userError('El enlace de edición expiró. Vuelve al listado y edita de nuevo.'),
    not_found: () => systemError('El vehículo no fue encontrado.'),
    unknown: () => systemError('No se pudo guardar el vehículo. Intenta de nuevo.')
}

export const garajeErrors = {
    validation: () => userError('Completa el nombre y la ubicación del garaje.'),
    token_expired: () => userError('El enlace de edición expiró. Vuelve al listado y edita de nuevo.'),
    unknown: () => systemError('No se pudo guardar el garaje. Intenta de nuevo.')
}

export const agenciaErrors = {
    validation: () => userError('Completa el nombre y la dirección de la agencia.'),
    token_expired: () => userError('El enlace de edición expiró. Vuelve al listado y edita de nuevo.'),
    unknown: () => systemError('No se pudo guardar la agencia. Intenta de nuevo.')
}

export const reservaErrors = {
    validation: () => userError('Completa todos los campos: vehículo, cliente, agencia, precio, gasolina y fechas.'),
    auto_not_found: () => userError('El vehículo seleccionado no existe.'),
    auto_reserved: () => userError('Ese vehículo ya tiene una reserva activa.'),
    unknown: () => systemError('Ocurrió un error inesperado al crear la reserva. Intenta de nuevo.')
}

export function mapClientDbError(reason) {
    const map = {
        dni_duplicate: clientErrors.dni_duplicate,
        sponsor_taken: clientErrors.sponsor_taken,
        sponsor_self: clientErrors.sponsor_self
    }
    return (map[reason] || clientErrors.unknown)()
}
