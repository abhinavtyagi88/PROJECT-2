'use client';
import { useState } from 'react';
import { ChevronLeft, Upload, X, Loader2, ChevronDown } from 'lucide-react';
import { product } from '@/utils/Api/product';
import { useAuth } from '@/context/Authcontext'
import { useRouter } from 'next/navigation';

const AVAILABLE_COLORS = [
  { name: 'Red', hex: '#EF4444' },
  { name: 'Crimson', hex: '#DC143C' },
  { name: 'Pink', hex: '#EC4899' },
  { name: 'Blue', hex: '#3B82F6' },
  { name: 'Navy', hex: '#001F3F' },
  { name: 'Cyan', hex: '#06B6D4' },
  { name: 'Green', hex: '#10B981' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Yellow', hex: '#FBBF24' },
  { name: 'Orange', hex: '#F97316' },
  { name: 'Purple', hex: '#A855F7' },
  { name: 'Black', hex: '#000000' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Gray', hex: '#6B7280' },
];

const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'One Size'];

interface ColorVariant {
  color: string;
  stock: string;
}

interface Variant {
  size: string;
  colorVariants: ColorVariant[];
}

interface ProductFormData {
  name: string;
  tags: string[];
  price: string;
  originalPrice: string;
  description: string;
  category: string;
  stock: string;
  variants: Variant[];
}

export default function CreateProductPage() {
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    tags: [],
    price: '',
    originalPrice: '',
    description: '',
    category: '',
    stock: '',
    variants: [],
  });

  const [tagInput, setTagInput] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [expandedSizeIndex, setExpandedSizeIndex] = useState<number | null>(null);

  const router = useRouter();
  const { user } = useAuth();
  console.log(user);

  if (user?.role !== 'admin' ) {
    router.push("/new-arrivals");
  }

  const toggleColorForSize = (sizeIndex: number, colorName: string) => {
    setFormData(prev => {
      const newVariants = prev.variants.map(v => ({
        ...v,
        colorVariants: [...v.colorVariants]
      }));
      const variant = newVariants[sizeIndex];

      const existingColorIndex = variant.colorVariants.findIndex(
        cv => cv.color.toLowerCase() === colorName.toLowerCase()
      );

      if (existingColorIndex > -1) {
        variant.colorVariants.splice(existingColorIndex, 1);
      } else {
        variant.colorVariants.push({
          color: colorName,
          stock: '0'
        });
      }

      return { ...prev, variants: newVariants };
    });
  };

  const isColorSelected = (sizeIndex: number, colorName: string): boolean => {
    if (sizeIndex >= formData.variants.length) return false;
    
    const variant = formData.variants[sizeIndex];
    return variant.colorVariants.some(
      cv => cv.color.toLowerCase() === colorName.toLowerCase()
    );
  };

  const updateColorStock = (sizeIndex: number, colorIndex: number, stock: string) => {
    setFormData(prev => {
      const newVariants = prev.variants.map(v => ({
        ...v,
        colorVariants: [...v.colorVariants]
      }));
      newVariants[sizeIndex].colorVariants[colorIndex].stock = stock;
      return { ...prev, variants: newVariants };
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (index: number) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index)
    }));
  };

  const addSize = (size: string) => {
    const sizeExists = formData.variants.some(v => v.size === size);
    if (!sizeExists) {
      setFormData(prev => ({
        ...prev,
        variants: [...prev.variants, { size, colorVariants: [] }]
      }));
    }
  };

  const removeSize = (index: number) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index)
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    const validFiles = files.filter(file => {
      if (!file.type.startsWith('image/')) {
        alert(`${file.name} is not an image file`);
        return false;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert(`${file.name} is too large. Maximum size is 5MB`);
        return false;
      }
      return true;
    });

    setImages(prev => [...prev, ...validFiles]);
    
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) newErrors.name = 'Product name is required';
    if (!formData.price) newErrors.price = 'Price is required';
    if (parseFloat(formData.price) <= 0) newErrors.price = 'Price must be greater than 0';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (imagePreviews.length === 0) newErrors.images = 'At least one image is required';
    
    const hasVariantsWithColors = formData.variants.some(variant => 
      variant.colorVariants.length > 0
    );
    if (!hasVariantsWithColors) {
      newErrors.variants = 'At least one size-color variant is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const formDataToSend = new FormData();
      
      formDataToSend.append('name', formData.name);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('originalPrice', formData.originalPrice || '');
      formDataToSend.append('tags', JSON.stringify(formData.tags));
      formDataToSend.append('variants', JSON.stringify(formData.variants));
      
      images.forEach((image) => {
        formDataToSend.append('images', image);
      });

      const result = await product.create(formDataToSend);

      if (!result.success) {
        const errorData = await result.catch(() => ({ message: 'Failed to create product' }));
        throw new Error(errorData.message || 'Failed to create product');
      }

      
      
      alert('Product created successfully!');
      
      setFormData({
        name: '',
        tags: [],
        price: '',
        originalPrice: '',
        description: '',
        category: '',
        stock: '',
        variants: [],
      });
      setImages([]);
      setImagePreviews([]);
      setTagInput('');
      
    } catch (err: any) {
      console.error('Error creating product:', err);
      setSubmitError(err.message || 'Failed to create product. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getColorHex = (colorName: string) => {
    return AVAILABLE_COLORS.find(c => c.name === colorName)?.hex || '#000000';
  };

  const getSelectedSizes = () => formData.variants.map(v => v.size);

  return (
    <main className="min-h-screen bg-gray-50">
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="space-y-8">
            <div>
              <h1 className="text-4xl font-bold mb-2">Create New Product</h1>
              <p className="text-gray-600">Add a new product to your catalog</p>
            </div>

            {submitError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                <strong>Error: </strong>{submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="border border-gray-200 rounded-xl p-6 space-y-6 bg-white">
                <h2 className="text-xl font-bold">Basic Information</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="font-semibold text-sm">Product Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter product name"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.name ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className="font-semibold text-sm">Category *</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.category ? 'border-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option value="">Select a category</option>
                      <option value="mens-fashion">Men's Fashion</option>
                      <option value="womens-fashion">Women's Fashion</option>
                      <option value="accessories">Accessories</option>
                    </select>
                    {errors.category && <p className="text-sm text-red-500">{errors.category}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="font-semibold text-sm">Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Enter product description..."
                    rows={4}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none ${
                      errors.description ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.description && <p className="text-sm text-red-500">{errors.description}</p>}
                </div>

                <div className="space-y-2">
                  <label className="font-semibold text-sm">Tags</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddTag();
                        }
                      }}
                      placeholder="Add tags..."
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddTag}
                      className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition"
                    >
                      Add
                    </button>
                  </div>
                  {formData.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm"
                        >
                          {tag}
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(index)}
                            className="text-blue-500 hover:text-blue-700"
                          >
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="border border-gray-200 rounded-xl p-6 space-y-6 bg-white">
                <h2 className="text-xl font-bold">Pricing</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="font-semibold text-sm">Sale Price *</label>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">$</span>
                      <input
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleInputChange}
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                        className={`flex-1 px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          errors.price ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                    </div>
                    {errors.price && <p className="text-sm text-red-500">{errors.price}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className="font-semibold text-sm">Original Price</label>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">$</span>
                      <input
                        type="number"
                        name="originalPrice"
                        value={formData.originalPrice}
                        onChange={handleInputChange}
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="border border-gray-200 rounded-xl p-6 space-y-6 bg-white">
                <h2 className="text-xl font-bold">Product Images</h2>
                
                <label className="border-2 border-dashed border-gray-300 rounded-xl p-8 cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition block">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <div className="flex flex-col items-center justify-center gap-4">
                    <Upload size={40} className="text-gray-400" />
                    <div className="text-center">
                      <p className="font-semibold">Click to upload images</p>
                      <p className="text-sm text-gray-600">PNG, JPG, WEBP up to 5MB</p>
                    </div>
                  </div>
                </label>

                {errors.images && <p className="text-sm text-red-500">{errors.images}</p>}

                {imagePreviews.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-600 mb-3">{imagePreviews.length} image(s) selected</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                      {imagePreviews.map((preview, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={preview}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-24 object-cover rounded-lg border border-gray-300"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="border border-gray-200 rounded-xl p-6 space-y-6 bg-white">
                <div>
                  <h2 className="text-xl font-bold mb-2">Product Variants</h2>
                  <p className="text-sm text-gray-600">Select sizes, then add colors and stock for each size</p>
                </div>

                {errors.variants && <p className="text-sm text-red-500">{errors.variants}</p>}

                <div className="space-y-3">
                  <label className="font-semibold text-sm">Step 1: Select Available Sizes</label>
                  <div className="flex flex-wrap gap-2">
                    {SIZE_OPTIONS.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => addSize(size)}
                        disabled={getSelectedSizes().includes(size)}
                        className={`px-4 py-2 rounded-lg border transition text-sm font-medium ${
                          getSelectedSizes().includes(size)
                            ? 'bg-blue-100 border-blue-500 text-blue-700 cursor-not-allowed'
                            : 'bg-white border-gray-300 hover:border-blue-500 text-gray-700'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {formData.variants.length > 0 && (
                  <div className="space-y-4">
                    <label className="font-semibold text-sm block">Step 2: Add Colors & Stock for Each Size</label>
                    {formData.variants.map((variant, sizeIndex) => (
                      <div key={sizeIndex} className="border border-gray-200 rounded-lg overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setExpandedSizeIndex(expandedSizeIndex === sizeIndex ? null : sizeIndex)}
                          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition"
                        >
                          <div className="flex items-center gap-3">
                            <div className="font-semibold text-lg bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                              {variant.size}
                            </div>
                            <span className="text-sm text-gray-600">
                              {variant.colorVariants.length} color(s)
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <ChevronDown
                              size={20}
                              className={`transition ${expandedSizeIndex === sizeIndex ? 'rotate-180' : ''}`}
                            />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeSize(sizeIndex);
                              }}
                              className="text-red-500 hover:text-red-700 transition"
                            >
                              <X size={18} />
                            </button>
                          </div>
                        </button>

                        {expandedSizeIndex === sizeIndex && (
                          <div className="p-4 space-y-4 bg-white border-t border-gray-200">
                            <div className="space-y-3">
                              <label className="text-sm font-medium text-gray-700">Select Colors</label>
                              <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
                                {AVAILABLE_COLORS.map((color) => {
                                  const isSelected = isColorSelected(sizeIndex, color.name);
                                  
                                  return (
                                    <div
                                      key={color.name}
                                      onClick={() => toggleColorForSize(sizeIndex, color.name)}
                                      className={`flex flex-col items-center gap-1 p-2 rounded-lg border-2 transition cursor-pointer ${
                                        isSelected
                                          ? 'border-blue-500 bg-blue-50'
                                          : 'border-gray-300 hover:border-blue-300'
                                      }`}
                                      title={color.name}
                                    >
                                      <div
                                        className="w-6 h-6 rounded-full border border-gray-300 shadow-sm"
                                        style={{ backgroundColor: color.hex }}
                                      />
                                      <span className="text-xs font-medium text-center truncate w-full text-gray-700">
                                        {color.name}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {variant.colorVariants.length > 0 && (
                              <div className="space-y-3 pt-4 border-t border-gray-200">
                                <label className="text-sm font-medium text-gray-700">Stock Quantity per Color</label>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                  {variant.colorVariants.map((colorVar, colorIndex) => (
                                    <div key={colorIndex} className="space-y-2">
                                      <div className="flex items-center gap-2">
                                        <div
                                          className="w-4 h-4 rounded-full border border-gray-300"
                                          style={{ backgroundColor: getColorHex(colorVar.color) }}
                                        />
                                        <span className="text-sm font-medium text-gray-700 truncate">
                                          {colorVar.color}
                                        </span>
                                      </div>
                                      <input
                                        type="number"
                                        value={colorVar.stock}
                                        onChange={(e) => updateColorStock(sizeIndex, colorIndex, e.target.value)}
                                        placeholder="Stock qty"
                                        min="0"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                      />
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {variant.colorVariants.length === 0 && (
                              <p className="text-sm text-gray-500 text-center py-4">
                                Select at least one color for this size
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-4 pt-6">
                <button 
                  type="button"
                  className="flex-1 px-6 py-3 text-center border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Create Product'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}