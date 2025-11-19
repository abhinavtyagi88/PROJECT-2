'use client';

import { useState } from 'react';
import { ChevronDown, Upload, X, Loader2 } from 'lucide-react';
import { productApi } from '@/utils/Api/product';
import { useAuth } from '@/context/Authcontext';
import { useRouter } from 'next/navigation';
import type { ColorVariant, Variant } from '@/utils/Types/products.types';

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
] as const;

const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'One Size'] as const;

interface ProductFormData {
  name: string;
  tags: string[];
  price: string;
  originalPrice: string;
  description: string;
  category: string;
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
    variants: [],
  });

  const [tagInput, setTagInput] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [errors, setErrors] = useState<Partial<Record<keyof ProductFormData | 'images' | 'variants', string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [expandedSizeIndex, setExpandedSizeIndex] = useState<number | null>(null);

  const router = useRouter();
  const { user } = useAuth();

  if (user?.role !== 'admin') {
    router.push('/new-arrivals');
    return null;
  }

  const toggleColorForSize = (sizeIndex: number, colorName: string) => {
    setFormData((prev) => {
      const newVariants = [...prev.variants];
      const variant = newVariants[sizeIndex];
      const existingIndex = variant.colorVariants.findIndex(
        (cv) => cv.color.toLowerCase() === colorName.toLowerCase()
      );

      if (existingIndex > -1) {
        variant.colorVariants = variant.colorVariants.filter((_, i) => i !== existingIndex);
      } else {
        variant.colorVariants = [...variant.colorVariants, { color: colorName, stock: 0 }];
      }

      return { ...prev, variants: newVariants };
    });
  };

  const isColorSelected = (sizeIndex: number, colorName: string): boolean => {
    return formData.variants[sizeIndex]?.colorVariants.some(
      (cv) => cv.color.toLowerCase() === colorName.toLowerCase()
    ) ?? false;
  };

  const updateColorStock = (sizeIndex: number, colorIndex: number, value: string) => {
    const stock = value === '' ? 0 : Math.max(0, parseInt(value, 10) || 0);
    setFormData((prev) => {
      const newVariants = [...prev.variants];
      newVariants[sizeIndex].colorVariants[colorIndex].stock = stock;
      return { ...prev, variants: newVariants };
    });
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !formData.tags.includes(trimmed)) {
      setFormData((prev) => ({ ...prev, tags: [...prev.tags, trimmed] }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index),
    }));
  };

  const addSize = (size: string) => {
    if (!formData.variants.some((v) => v.size === size)) {
      setFormData((prev) => ({
        ...prev,
        variants: [...prev.variants, { size, colorVariants: [] }],
      }));
    }
  };

  const removeSize = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));
    if (expandedSizeIndex !== null) {
      if (expandedSizeIndex === index) setExpandedSizeIndex(null);
      else if (expandedSizeIndex > index) setExpandedSizeIndex(expandedSizeIndex - 1);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles: File[] = [];
    const newPreviews: string[] = [];

    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        alert(`${file.name} is not an image`);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert(`${file.name} exceeds 5MB limit`);
        continue;
      }
      validFiles.push(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        newPreviews.push(reader.result as string);
        if (newPreviews.length === validFiles.length) {
          setImages((p) => [...p, ...validFiles]);
          setImagePreviews((p) => [...p, ...newPreviews]);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (index: number) => {
    setImages((p) => p.filter((_, i) => i !== index));
    setImagePreviews((p) => p.filter((_, i) => i !== index));
  };

  const validateForm = (): boolean => {
    const newErrors: typeof errors = {};

    if (!formData.name.trim()) newErrors.name = 'Product name is required';
    if (!formData.price || Number(formData.price) <= 0) newErrors.price = 'Valid price is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (images.length === 0) newErrors.images = 'At least one image is required';

    const hasStock = formData.variants.some((v) =>
      v.colorVariants.some((cv) => cv.stock > 0)
    );
    if (!hasStock) newErrors.variants = 'At least one variant with stock > 0 is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const payload = new FormData();
      payload.append('name', formData.name.trim());
      payload.append('price', formData.price);
      payload.append('description', formData.description.trim());
      payload.append('category', formData.category);
      if (formData.originalPrice) payload.append('originalPrice', formData.originalPrice);
      payload.append('tags', JSON.stringify(formData.tags));
      payload.append('variants', JSON.stringify(formData.variants));

      images.forEach((file) => payload.append('images', file));

      await productApi.create(payload as any);

      alert('Product created successfully!');
      router.push('/admin/products');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to create product');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getColorHex = (colorName: string) =>
    AVAILABLE_COLORS.find((c) => c.name === colorName)?.hex ?? '#000000';

  const getSelectedSizes = () => formData.variants.map((v) => v.size);

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="space-y-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Create New Product</h1>
            <p className="text-gray-600">Add a new product to your catalog</p>
          </div>

          {submitError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              <strong>Error:</strong> {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-6">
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
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.name ? 'border-red-500' : 'border-gray-300'}`}
                  />
                  {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
                </div>

                <div className="space-y-2">
                  <label className="font-semibold text-sm">Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.category ? 'border-red-500' : 'border-gray-300'}`}
                  >
                    <option value="">Select category</option>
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
                  rows={4}
                  placeholder="Enter product description..."
                  className={`w-full px-4 py-3 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.description ? 'border-red-500' : 'border-gray-300'}`}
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
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                    placeholder="Type and press Enter..."
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-6 py-3 bg-gray-100 rounded-lg font-semibold hover:bg-gray-200"
                  >
                    Add
                  </button>
                </div>
                {formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {formData.tags.map((tag, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm"
                      >
                        {tag}
                        <button type="button" onClick={() => handleRemoveTag(i)}>
                          <X size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-6">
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
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      className={`flex-1 px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.price ? 'border-red-500' : 'border-gray-300'}`}
                    />
                  </div>
                  {errors.price && <p className="text-sm text-red-500">{errors.price}</p>}
                </div>

                <div className="space-y-2">
                  <label className="font-semibold text-sm">Original Price (Optional)</label>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">$</span>
                    <input
                      type="number"
                      name="originalPrice"
                      value={formData.originalPrice}
                      onChange={handleInputChange}
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-6">
              <h2 className="text-xl font-bold">Product Images</h2>
              <label className="block border-2 border-dashed border-gray-300 rounded-xl p-8 cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <div className="flex flex-col items-center gap-4">
                  <Upload size={40} className="text-gray-400" />
                  <div className="text-center">
                    <p className="font-semibold">Click to upload</p>
                    <p className="text-sm text-gray-600">PNG, JPG, WEBP up to 5MB</p>
                  </div>
                </div>
              </label>

              {errors.images && <p className="text-sm text-red-500">{errors.images}</p>}

              {imagePreviews.length > 0 && (
                <div>
                  <p className="text-sm text-gray-600 mb-3">{imagePreviews.length} image(s)</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {imagePreviews.map((src, i) => (
                      <div key={i} className="relative group">
                        <img
                          src={src}
                          alt={`Preview ${i + 1}`}
                          className="w-full h-24 object-cover rounded-lg border"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(i)}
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

            <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-6">
              <div>
                <h2 className="text-xl font-bold mb-2">Product Variants</h2>
                <p className="text-sm text-gray-600">Select sizes → add colors → set stock</p>
              </div>

              {errors.variants && <p className="text-sm text-red-500">{errors.variants}</p>}

              <div className="space-y-4">
                <div>
                  <label className="font-semibold text-sm">Available Sizes</label>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {SIZE_OPTIONS.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => addSize(size)}
                        disabled={getSelectedSizes().includes(size)}
                        className={`px-4 py-2 rounded-lg border text-sm font-medium transition ${
                          getSelectedSizes().includes(size)
                            ? 'bg-blue-100 border-blue-500 text-blue-700 cursor-not-allowed'
                            : 'bg-white border-gray-300 hover:border-blue-500'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {formData.variants.length > 0 && (
                  <div className="space-y-4">
                    <label className="font-semibold text-sm block">Configure Each Size</label>
                    {formData.variants.map((variant, idx) => (
                      <div key={idx} className="border border-gray-200 rounded-lg overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setExpandedSizeIndex(expandedSizeIndex === idx ? null : idx)}
                          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition"
                        >
                          <div className="flex items-center gap-3">
                            <div className="font-semibold text-lg bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                              {variant.size}
                            </div>
                            <span className="text-sm text-gray-600">
                              {variant.colorVariants.length} color{variant.colorVariants.length !== 1 ? 's' : ''}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <ChevronDown
                              size={20}
                              className={`transition ${expandedSizeIndex === idx ? 'rotate-180' : ''}`}
                            />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeSize(idx);
                              }}
                              className="text-red-500 hover:text-red-700"
                            >
                              <X size={18} />
                            </button>
                          </div>
                        </button>

                        {expandedSizeIndex === idx && (
                          <div className="p-6 space-y-6">
                            <div>
                              <label className="text-sm font-medium">Colors</label>
                              <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 mt-3">
                                {AVAILABLE_COLORS.map((c) => {
                                  const selected = isColorSelected(idx, c.name);
                                  return (
                                    <button
                                      key={c.name}
                                      type="button"
                                      onClick={() => toggleColorForSize(idx, c.name)}
                                      className={`flex flex-col items-center gap-1 p-3 rounded-lg border-2 transition ${
                                        selected ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-300'
                                      }`}
                                    >
                                      <div
                                        className="w-8 h-8 rounded-full border border-gray-400"
                                        style={{ backgroundColor: c.hex }}
                                      />
                                      <span className="text-xs">{c.name}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {variant.colorVariants.length > 0 && (
                              <div className="pt-4 border-t">
                                <label className="text-sm font-medium">Stock per Color</label>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                                  {variant.colorVariants.map((cv, cIdx) => (
                                    <div key={cIdx} className="space-y-2">
                                      <div className="flex items-center gap-2">
                                        <div
                                          className="w-5 h-5 rounded-full border"
                                          style={{ backgroundColor: getColorHex(cv.color) }}
                                        />
                                        <span className="text-sm font-medium">{cv.color}</span>
                                      </div>
                                      <input
                                        type="number"
                                        value={cv.stock}
                                        onChange={(e) => updateColorStock(idx, cIdx, e.target.value)}
                                        min="0"
                                        placeholder="0"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                      />
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-4 pt-8">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="flex-1 px-6 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition"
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
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}