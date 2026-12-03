import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { create, getAll, getOne, update, remove } from './tasks.controller';

const router = Router();

router.use(authenticate);

router.get('/', getAll);
router.get('/:id', getOne);
router.post('/', create);
router.patch('/:id', update);
router.delete('/:id', remove);

export default router;