import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate, authorizeRoles } from '../../middlewares/auth.middleware';
import { create, getAll, getOne, update, remove } from './projects.controller';

const router = Router();

router.use(authenticate);

router.get('/', getAll);
router.get('/:id', getOne);
router.post('/', authorizeRoles(Role.ADMIN, Role.MANAGER), create);
router.patch('/:id', authorizeRoles(Role.ADMIN, Role.MANAGER), update);
router.delete('/:id', authorizeRoles(Role.ADMIN, Role.MANAGER), remove);

export default router;