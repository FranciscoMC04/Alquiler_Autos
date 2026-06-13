import { ClientModel } from "../model/ClientModel.js";
import { validateClient } from "../public/validation/clienteValidation.js";
import jwt from "jsonwebtoken";
import { SECRET } from "../public/utils/jwt.js";
import { clientErrors, mapClientDbError } from "../public/utils/formErrors.js";

function toFormView(body, token = null) {
    return {
        dni: body.dni || '',
        nombre: body.nombre || '',
        direccion: body.direccion || '',
        telefono: body.telefono || '',
        sponsor_id: body.sponsor || '',
        token
    }
}

export class clientController {
    static async index(req, res) {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 5;
        const search = req.query.search || "";
        let result;
        if (!search) {
            result = await ClientModel.getAll({ page, limit });
        } else {
            result = await ClientModel.searchPagination({ query: search, page, limit });
        }

        for (const client of result.data) {
            if (client.sponsor_id !== null) {
                const [sponsor] = await ClientModel.searchCliente({ input: client.sponsor_id });
                client.sponsor_id = sponsor.dni;
            } else {
                client.sponsor_id = "No avalado";
            }
        }
        for (const client of result.data) {
            const token = jwt.sign({ id: client.cliente_id }, SECRET, { expiresIn: "1h" });
            client.token = token;
        }

        res.render("clients/index", {
            clients: result.data,
            currentPage: result.page,
            totalPages: result.pages, search
        });
    }

    static async new(req, res) {
        res.render('clients/new', { form: {}, error: null });
    }

    static async create(req, res) {
        const form = { ...req.body }
        const input = { ...req.body }

        if (input.sponsor && String(input.sponsor).trim() !== '') {
            const sponsor = await ClientModel.validateSponsor({ input })
            if (!sponsor) {
                return res.status(400).render('clients/new', {
                    form,
                    error: clientErrors.sponsor_not_found()
                })
            }
            input.sponsor = sponsor
        } else {
            input.sponsor = null
        }

        const result = validateClient(input)
        if (result.error) {
            return res.status(400).render('clients/new', {
                form,
                error: clientErrors.validation()
            })
        }

        const newCliente = await ClientModel.create({ input: result.data })
        if (!newCliente.ok) {
            return res.status(400).render('clients/new', {
                form,
                error: mapClientDbError(newCliente.reason)
            })
        }

        return res.redirect('/clients');
    }

    static async edit(req, res) {
        try {
            const { token } = req.params;
            const decoded = jwt.verify(token, SECRET);
            const id = decoded.id;
            const clients = await ClientModel.findById(id)

            if (!clients) {
                return res.status(404).render('404', {
                    title: 'No encontrado',
                    message: 'El cliente no existe.',
                    backUrl: '/clients'
                })
            }
            if (clients.sponsor_id !== null) {
                const [sponsor] = await ClientModel.searchCliente({ input: clients.sponsor_id });
                clients.sponsor_id = sponsor.dni;
            } else {
                clients.sponsor_id = "No avalado";
            }
            clients.token = token;
            res.render('clients/edit', { clients, error: null });
        } catch (err) {
            return res.status(400).render('404', {
                title: 'Enlace expirado',
                message: clientErrors.token_expired().message,
                backUrl: '/clients'
            })
        }
    }

    static async update(req, res) {
        try {
            const { token } = req.params;
            const decoded = jwt.verify(token, SECRET);
            const id = decoded.id;
            const form = { ...req.body }
            const input = { ...req.body }

            const existing = await ClientModel.findById(id)
            if (!existing) {
                return res.status(404).render('404', {
                    title: 'No encontrado',
                    message: 'El cliente no existe.',
                    backUrl: '/clients'
                })
            }

            if (input.sponsor && String(input.sponsor).trim() !== '') {
                const sponsor = await ClientModel.validateSponsor({ input })
                if (!sponsor) {
                    return res.status(400).render('clients/edit', {
                        clients: toFormView(form, token),
                        error: clientErrors.sponsor_not_found()
                    })
                }
                input.sponsor = sponsor
            } else {
                input.sponsor = null
            }

            const result = validateClient(input)
            if (result.error) {
                return res.status(400).render('clients/edit', {
                    clients: toFormView(form, token),
                    error: clientErrors.validation()
                })
            }

            const updated = await ClientModel.update({ input: result.data, id })
            if (!updated.ok) {
                return res.status(400).render('clients/edit', {
                    clients: toFormView(form, token),
                    error: mapClientDbError(updated.reason)
                })
            }
            return res.redirect('/clients');
        } catch (err) {
            console.error(err)
            return res.status(400).render('404', {
                title: 'Enlace expirado',
                message: clientErrors.token_expired().message,
                backUrl: '/clients'
            })
        }
    }

    static async delete(req, res) {
        const { token } = req.params;
        const decoded = jwt.verify(token, SECRET);
        const id = decoded.id;
        const clients = await ClientModel.findById(id)
        if (!clients) return res.status(404).render('404')
        const deleteClient = await ClientModel.delete(id)
        if (!deleteClient) return res.status(404).render('404')
        return res.redirect('/clients');
    }
}
