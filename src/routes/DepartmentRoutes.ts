import { Router } from 'express';
import { createDepartment, getAllDepartments, updateDepartment, deleteDepartment } from '../controllers/DepartmentController';

const router = Router();

router.post('/api/department', createDepartment);
router.get('/api/departments', getAllDepartments);
router.put('/api/department/:id', updateDepartment);
router.delete('/api/department/:id', deleteDepartment);

export default router;
