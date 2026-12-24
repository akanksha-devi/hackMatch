import express from 'express';
import {
  getHackathons,
  getHackathonById,
  createHackathon,
  updateHackathon,
  deleteHackathon,
  reviewHackathon,
} from '../controllers/hackathonController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Optional authentication to view Global vs College hackathons
// Falls back gracefully to public Global view if a stale/expired token is sent
const optionalProtect = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    const fakeRes = {
      status: () => ({ json: () => next() }),
    };
    return protect(req, fakeRes, next);
  }
  next();
};

router.get('/', optionalProtect, getHackathons);
router.get('/:id', optionalProtect, getHackathonById);
router.post('/', protect, createHackathon);
router.put('/:id', protect, updateHackathon);
router.patch('/:id', protect, updateHackathon);
router.patch('/:id/review', protect, reviewHackathon);
router.delete('/:id', protect, deleteHackathon);

export default router;
