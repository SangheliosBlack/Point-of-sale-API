import Router from 'express';
import passport from 'passport';
import ReportsController from '../controllers/reportsController.js';
import checkPermissions from '../middlewares/checkPermissions.js';

const router = Router();
router.use(passport.authenticate('jwt', { session: false }));
router.get('/sales-summary', checkPermissions('read', 'all'), ReportsController.salesSummary);
export default router;
