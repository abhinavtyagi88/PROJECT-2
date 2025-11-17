// routes/userRoutes.js
import express from 'express';
import {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
//   updateLastLogin
} from '../Controllers/user.controller.js';
import { authenticate, authorize } from '../Middlewares/auth.middleware.js';
import { register } from '../Controllers/auth.controller.js';
import { validateUser } from '../Middlewares/validation.middleware.js';

const router = express.Router();

// Public routes
router.post('/signup', 
    // validateUser,
     register);


// Protected routes (require authentication)
router.get('/', authenticate, getUsers);
// router.get('/:id', authenticate, getUserById);
router.put('/:id', authenticate, validateUser, updateUser);
router.patch('/:id', authenticate, validateUser, updateUser);
router.delete('/:id', authenticate, deleteUser);
// router.patch('/:id/last-login', authenticate, updateLastLogin);

export default router;