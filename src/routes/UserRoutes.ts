import { Router } from 'express';
import { createUser, updateUser, getAllUsers, findUserByEmail, getAllUsersRoles, getAllManagers, googleAuthLogin } from '../controllers/UserController';

const router = Router();

router.post('/api/user', createUser);
router.put('/api/user/:uid', updateUser);
router.get('/api/users', getAllUsers);
router.get('/api/user/email/:email', findUserByEmail);
router.get('/api/roles', getAllUsersRoles);
router.get('/api/users/managers', getAllManagers);

router.post('/api/auth/google', googleAuthLogin);

export default router;
