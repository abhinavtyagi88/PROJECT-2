import express from 'express';
import {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    // updateProductStock
} from '../Controllers/product.controller.js';
import { auth, requireAdmin } from '../Middlewares/auth.middleware.js';
import { upload } from "../Middlewares/imageUpload.js";

// import { validateProduct, validateId } from '../Middlewares/validation.js';

const router = express.Router();

// Public routes
router.get('/', getProducts);
router.get('/:id', getProductById);

// Protected routes (admin only)
router.post('/', requireAdmin, upload.array("images",6), createProduct);
router.put('/:id', requireAdmin, upload.array("images",6), updateProduct);
router.delete('/:id', requireAdmin, deleteProduct);
// router.patch('/:id/stock', requireAdmin, updateProductStock);

export default router;