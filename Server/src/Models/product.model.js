import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Product name is required'],
        trim: true,
        maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    description: {
        type: String,
        required: [true, 'Product description is required'],
        trim: true,
        maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    price: {
        type: Number,
        required: [true, 'Product price is required'],
        min: [0, 'Price cannot be negative'],
    },
    originalPrice: {
        type: Number,
        min: [0, 'Original price cannot be negative'],
        default: null,
    },
    tags: {
        type: [String],
        default: [],
        validate: {
            validator: function(tags) {
                return tags.length <= 10;
            },
            message: 'Cannot have more than 10 tags'
        }
    },
    category: {
        type: String,
        required: [true, 'Product category is required'],
        trim: true,
        maxlength: [50, 'Category cannot exceed 50 characters'],
    },
    images: {
        type: [String],
        default: [],
        validate: {
            validator: function(images) {
                return images.length > 0;
            },
            message: 'At least one image is required'
        }
    },
    // New Variants Structure: Size > Color > Stock
    variants: [
        {
            size: {
                type: String,
                required: [true, 'Size is required'],
                enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'One Size'],
            },
            colorVariants: [
                {
                    color: {
                        type: String,
                        required: [true, 'Color is required'],
                    },
                    stock: {
                        type: Number,
                        required: [true, 'Stock is required'],
                        min: [0, 'Stock cannot be negative'],
                        default: 0,
                    },
                    _id: false, // Prevent generating separate IDs for color variants
                }
            ],
            _id: false, // Prevent generating separate IDs for size variants
        }
    ],
    isActive: {
        type: Boolean,
        default: true,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

// Update updatedAt before saving
productSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

// Update updatedAt before update
productSchema.pre('findOneAndUpdate', function(next) {
    this.set({ updatedAt: Date.now() });
    next();
});

// Index for better search performance
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ createdAt: -1 });

export default mongoose.model("Product", productSchema);