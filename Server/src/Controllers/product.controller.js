import Product from "../models/product.model.js";
import { uploadImages } from "../Middlewares/imageUpload.js";

// Create Product
export const createProduct = async (req, res) => {
    try {
        const { name, description, price, originalPrice, category, tags, variants } = req.body;
        const createdBy = req.user._id; // Assuming user is authenticated

        // Validate required fields
        if (!name || !description || !price || !category) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: name, description, price, category'
            });
        }

        // Upload images
        let uploadedImages = [];
        if (req.files || req.files.length > 0) {
            uploadedImages = await uploadImages(req.files);
            uploadedImages = uploadedImages.map(img => img.secure_url); // Extract URLs from Cloudinary response
        } else {
            return res.status(400).json({
                success: false,
                message: 'At least one image is required'
            });
        }

        // Parse variants if it's a string (from FormData)
        let parsedVariants = variants;
        if (typeof variants === 'string') {
            try {
                parsedVariants = JSON.parse(variants);
            } catch (err) {
                // If not JSON, assume it's already an array
                parsedVariants = variants;
            }
        }

        // Validate variants structure
        if (!Array.isArray(parsedVariants) || parsedVariants.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'At least one size variant with colors and stock is required'
            });
        }

        // Validate each variant has colors
        const hasValidVariants = parsedVariants.every(variant => 
            variant.colorVariants && 
            Array.isArray(variant.colorVariants) && 
            variant.colorVariants.length > 0
        );

        if (!hasValidVariants) {
            return res.status(400).json({
                success: false,
                message: 'Each size must have at least one color variant with stock quantity'
            });
        }

        // Parse tags if it's a string
        let parsedTags = tags || [];
        if (typeof tags === 'string') {
            parsedTags = tags.split(',').filter(tag => tag.trim());
        }

        // Create product object
        const productData = {
            name: name.trim(),
            description: description.trim(),
            price: parseFloat(price),
            originalPrice: originalPrice ? parseFloat(originalPrice) : null,
            category: category.trim(),
            tags: parsedTags.slice(0, 10), // Limit to 10 tags
            images: uploadedImages,
            variants: parsedVariants,
            createdBy,
            updatedBy: createdBy,
        };

        // Create and save product
        const product = await Product.create(productData);

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product,
        });

    } catch (error) {
        console.error('Error creating product:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error creating product',
        });
    }
};

// Get All Products
export const getProducts = async (req, res) => {
    try {
        const { page = 1, limit = 10, category, search } = req.query;

        let query = { isActive: true };

        if (category) {
            query.category = category;
        }

        if (search) {
            query.$text = { $search: search };
        }

        const products = await Product.find(query)
            .populate('createdBy', 'name email')
            .populate('updatedBy', 'name email')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 });

        const total = await Product.countDocuments(query);

        res.status(200).json({
            success: true,
            data: products,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit),
            },
        });

    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error fetching products',
        });
    }
};

// Get Single Product
export const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await Product.findById(id)
            .populate('createdBy', 'name email')
            .populate('updatedBy', 'name email');

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        res.status(200).json({
            success: true,
            data: product,
        });

    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error fetching product',
        });
    }
};

// Update Product
export const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, price, originalPrice, category, tags, variants } = req.body;
        const updatedBy = req.user._id;

        // Find product
        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        // Handle image uploads if files provided
        let uploadedImages = product.images;
        if (req.files && req.files.length > 0) {
            uploadedImages = await uploadImages(req.files);
            uploadedImages = uploadedImages.map(img => img.secure_url);
        }

        // Parse variants if provided
        let parsedVariants = variants;
        if (variants && typeof variants === 'string') {
            try {
                parsedVariants = JSON.parse(variants);
            } catch (err) {
                parsedVariants = variants;
            }
        }

        // Parse tags if provided
        let parsedTags = tags || product.tags;
        if (tags && typeof tags === 'string') {
            parsedTags = tags.split(',').filter(tag => tag.trim());
        }

        // Update product
        const updateData = {};
        if (name) updateData.name = name.trim();
        if (description) updateData.description = description.trim();
        if (price) updateData.price = parseFloat(price);
        if (originalPrice !== undefined) updateData.originalPrice = originalPrice ? parseFloat(originalPrice) : null;
        if (category) updateData.category = category.trim();
        if (tags) updateData.tags = parsedTags.slice(0, 10);
        if (req.files && req.files.length > 0) updateData.images = uploadedImages;
        if (variants) updateData.variants = parsedVariants;
        updateData.updatedBy = updatedBy;

        const updatedProduct = await Product.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        ).populate('createdBy', 'name email').populate('updatedBy', 'name email');

        res.status(200).json({
            success: true,
            message: 'Product updated successfully',
            data: updatedProduct,
        });

    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error updating product',
        });
    }
};

// Delete Product
export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await Product.findByIdAndUpdate(
            id,
            { isActive: false },
            { new: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        res.status(200).json({
            success: true,
            message: 'Product deleted successfully',
        });

    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Error deleting product',
        });
    }
};