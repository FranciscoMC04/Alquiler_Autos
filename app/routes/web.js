import { Router } from 'express'
import { clientController } from '../controller/clientController.js';
import { carsController } from '../controller/carsController.js';
import { garajeController } from '../controller/garajeController.js';
import { agenciaController } from '../controller/agenciaController.js';
import { autoReservaController } from '../controller/autoReservaController.js';

export const createRoute = ({ model }) => {
    const router = Router()

    if (model.name === 'ClientModel') {
        router.get('/', clientController.index);
        router.get('/new', clientController.new);
        router.post('/', clientController.create);
        router.get('/:token/edit', clientController.edit)
        router.post('/:token/update', clientController.update)
        router.post('/:token/delete', clientController.delete)
    }

    if (model.name === 'CarsModel') {
        router.get('/', carsController.index);
        router.get('/new', carsController.new);
        router.post('/', carsController.create);
        router.get('/:token/edit', carsController.edit)
        router.post('/:token/update', carsController.update)
        router.post('/:token/delete', carsController.delete)
    }

    if (model.name === 'GarajeModel') {
        router.get('/', garajeController.index);
        router.get('/new', garajeController.new);
        router.post('/', garajeController.create);
        router.get('/:token/edit', garajeController.edit)
        router.post('/:token/update', garajeController.update)
        router.post('/:token/delete', garajeController.delete)
    }

    if (model.name === 'agenciaModel') {
        router.get('/', agenciaController.index)
        router.get('/new', agenciaController.new)
        router.post('/', agenciaController.create)
        router.get('/:token/edit', agenciaController.edit)
        router.post('/:token/update', agenciaController.update)
        router.post('/:token/delete', agenciaController.delete)
    }

    if (model.name === 'autoReservaModel') {
        router.get('/', autoReservaController.index);
        router.get('/new', autoReservaController.new)
        router.post('/', autoReservaController.create)
        router.post('/:token/entregar', autoReservaController.entregar)
    }

    return router
}
