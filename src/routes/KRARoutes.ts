import { Router } from 'express';
import { createKRA, editKRA, deleteKRA, getAllKRAs, getDeparmentKRAs, getAllGrades } from '../controllers/KRAController';

const router = Router();

router.post('/api/kra', createKRA);
router.put('/api/kra/:id', editKRA);
router.delete('/api/kra/:id', deleteKRA);
router.get('/api/kras', getAllKRAs);
router.get('/api/kras/:id', getDeparmentKRAs);
router.get('/api/grades', getAllGrades);


export default router;
