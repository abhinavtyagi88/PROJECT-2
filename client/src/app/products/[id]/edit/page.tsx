'use client';

import { useState, useEffect } from 'react';
import { Upload, X, Loader2, ChevronDown } from 'lucide-react';
import { productApi } from '@/utils/Api/product';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/Authcontext';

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

interface ColorVariant {
  color: string;
  stock: number;
}

interface Variant {
  size: string;
  colorVariants: ColorVariant[];
}

export default function EditProductPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [tagInput, setTagInput] = useState('');
  const [expandedSizeIndex, setExpandedSizeIndex] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    price: string;
    originalPrice: string;
    category: string;
    tags: string[];
    variants: Variant[];
    images: string[]; // existing image URLs
  }>({
    name: '',
    description: '',
    price: '',
    originalPrice: '',
    category: '',
    tags: [],
    variants: [],
    images: [],
  });

  const [newImages, setNewImages] = useState<File[]>([]);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Redirect non-admin
  useEffect(() => {
    if (user && user.role !== 'admin') {
      router.replace('/new-arrivals');
    }
  }, [user, router]);

  // Fetch product
  useEffect(() => {
    async function fetchProduct() {
      try {
        const p = await productApi.fetchById(id);
        // if (!res.success || !res.data) throw new Error('Product not found');

        

        setFormData({
          name: p.name || '',
          description: p.description || '',
          price: p.price?.toString() || '',
          originalPrice: p.originalPrice?.toString() || '',
          category: p.category || '',
          tags: Array.isArray(p.tags)
            ? p.tags.filter((t: any) => typeof t === 'string' && t !== '[]' && t.trim() !== '')
            : [],
          images: p.images || [],
          variants: p.variants?.map((v: any) => ({
            size: v.size,
            colorVariants: v.colorVariants.map((cv: any) => ({
              color: cv.color,
              stock: Number(cv.stock) || 0,
            })),
          })) || [],
        });
      } catch (err) {
        setSubmitError('Failed to load product for editing');
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchProduct();
  }, [id]);

  const toggleColor = (sizeIndex: number, colorName: string) => {
    setFormData(prev => {
      const variants = [...prev.variants];
      const cv = variants[sizeIndex].colorVariants;
      const exists = cv.findIndex(c => c.color === colorName);

      if (exists > -1) {
        cv.splice(exists, 1);
      } else {
        cv.push({ color: colorName, stock: 0 });
      }
      return { ...prev, variants };
    });
  };

  const updateStock = (sizeIndex: number, colorIndex: number, value: string) => {
    const stock = value === '' ? 0 : parseInt(value, 10) || 0;
    setFormData(prev => {
      const variants = [...prev.variants];
      variants[sizeIndex].colorVariants[colorIndex].stock = stock;
      return { ...prev, variants };
    });
  };

  const addSize = (size: string) => {
    if (!formData.variants.some(v => v.size === size)) {
      setFormData(prev => ({
        ...prev,
        variants: [...prev.variants, { size, colorVariants: [] }],
      }));
    }
  };

  const removeSize = (index: number) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));
  };

  const addTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !formData.tags.includes(trimmed)) {
      setFormData(prev => ({ ...prev, tags: [...prev.tags, trimmed] }));
      setTagInput('');
    }
  };

  const removeTag = (index: number) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index),
    }));
  };

  const handleImageAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const valid = files.filter(f => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024);

    setNewImages(prev => [...prev, ...valid]);
    valid.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewImagePreviews(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeExistingImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const removeNewImage = (index: number) => {
    setNewImages(prev => prev.filter((_, i) => i !== index));
    setNewImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!formData.name.trim()) e.name = 'Product name is required';
    if (!formData.price || Number(formData.price) <= 0) e.price = 'Valid price required';
    if (!formData.description.trim()) e.description = 'Description required';
    if (!formData.category) e.category = 'Category required';
    if (formData.images.length + newImages.length === 0) e.images = 'At least one image required';
    if (formData.variants.every(v => v.colorVariants.length === 0)) e.variants = 'Add at least one size + color';

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const payload = new FormData();

      payload.append('name', formData.name);
      payload.append('description', formData.description);
      payload.append('price', formData.price);
      if (formData.originalPrice) payload.append('originalPrice', formData.originalPrice);
      payload.append('category', formData.category);
      payload.append('tags', JSON.stringify(formData.tags));
      payload.append('variants', JSON.stringify(formData.variants));
      payload.append('existingImages', JSON.stringify(formData.images)); // keep these URLs

      newImages.forEach(img => payload.append('images', img));

      const res = await productApi.update(id, payload as any);

      // if (!res.success) throw new Error(res.message || 'Update failed');

      alert('Product updated successfully!');
      router.push(`/products/${id}`);
    } catch (err: any) {
      setSubmitError(err.message || 'Failed to update product');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-2xl">Loading product...</div>;
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-5xl mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8">Edit Product</h1>

        {submitError && (
          <div className="bg-red-50 border border-red-300 text-red-700 px-6 py-4 rounded-lg mb-8">
            {submitError}
          </div>
        )}

        <form onSubmit={submit} className="space-y-8">
          {/* Basic Info */}
          <div className="bg-white rounded-xl border border-gray-200 p-8 space-y-6">
            <h2 className="text-2xl font-bold">Basic Information</h2>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block font-medium mb-2">Product Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Enter product name"
                />
                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block font-medium mb-2">Category *</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="">Select category</option>
                  <option value="mens-fashion">Men's Fashion</option>
                  <option value="womens-fashion">Women's Fashion</option>
                  <option value="accessories">Accessories</option>
                </select>
                {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category}</p>}
              </div>
            </div>

            <div>
              <label className="block font-medium mb-2">Description *</label>
              <textarea
                value={formData.description}
                onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={5}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
              />
              {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
            </div>

            <div>
              <label className="block font-medium mb-2">Tags</label>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  placeholder="Type and press Enter"
                  className="flex-1 px-4 py-3 border rounded-lg outline-none"
                />
                <button type="button" onClick={addTag} className="px-6 py-3 bg-gray-100 rounded-lg font-medium hover:bg-gray-200">
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2 mt-3">
                {formData.tags.map((tag, i) => (
                  <span key={i} className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-3 py-1.5 rounded-full text-sm">
                    {tag}
                    <button type="button" onClick={() => removeTag(i)}>
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="bg-white rounded-xl border border-gray-200 p-8">
            <h2 className="text-2xl font-bold mb-6">Pricing</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block font-medium mb-2">Sale Price *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={e => setFormData(prev => ({ ...prev, price: e.target.value }))}
                  className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
                {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price}</p>}
              </div>
              <div>
                <label className="block font-medium mb-2">Original Price (Optional)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.originalPrice}
                  onChange={e => setFormData(prev => ({ ...prev, originalPrice: e.target.value }))}
                  className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="bg-white rounded-xl border border-gray-200 p-8">
            <h2 className="text-2xl font-bold mb-6">Product Images</h2>

            <label className="block border-2 border-dashed border-gray-300 rounded-xl p-12 text-center cursor-pointer hover:border-blue-500 transition">
              <input type="file" multiple accept="image/*" onChange={handleImageAdd} className="hidden" />
              <Upload className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-lg font-medium">Click to add more images</p>
              <p className="text-sm text-gray-500">PNG, JPG, WEBP up to 5MB</p>
            </label>

            {(formData.images.length > 0 || newImagePreviews.length > 0) && (
              <div className="mt-8">
                <p className="text-sm text-gray-600 mb-4">
                  {formData.images.length} existing • {newImages.length} new
                </p>
                <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
                  {formData.images.map((url, i) => (
                    <div key={`old-${i}`} className="relative group">
                      <img src={url} alt="" className="w-full h-40 object-cover rounded-lg" />
                      <button
                        type="button"
                        onClick={() => removeExistingImage(i)}
                        className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                  {newImagePreviews.map((src, i) => (
                    <div key={`new-${i}`} className="relative group">
                      <img src={src} alt="" className="w-full h-40 object-cover rounded-lg" />
                      <button
                        type="button"
                        onClick={() => removeNewImage(i)}
                        className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {errors.images && <p className="text-red-500 text-sm mt-4">{errors.images}</p>}
          </div>

          {/* Variants */}
          <div className="bg-white rounded-xl border border-gray-200 p-8">
            <h2 className="text-2xl font-bold mb-6">Variants (Size & Color)</h2>

            <div className="mb-8">
              <p className="font-medium mb-3">Available Sizes</p>
              <div className="flex flex-wrap gap-3">
                {SIZE_OPTIONS.map(size => {
                  const isAdded = formData.variants.some(v => v.size === size);
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => addSize(size)}
                      disabled={isAdded}
                      className={`px-5 py-2 rounded-lg border font-medium transition ${
                        isAdded
                          ? 'bg-blue-100 text-blue-700 border-blue-500 cursor-not-allowed'
                          : 'bg-white hover:border-blue-500'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              {formData.variants.map((variant, sizeIdx) => (
                <div key={sizeIdx} className="border rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedSizeIndex(expandedSizeIndex === sizeIdx ? null : sizeIdx)}
                    className="w-full px-6 py-4 bg-gray-50 hover:bg-gray-100 flex justify-between items-center"
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-lg font-bold bg-blue-100 text-blue-700 px-4 py-2 rounded-lg">
                        {variant.size}
                      </span>
                      <span className="text-gray-600">
                        {variant.colorVariants.length} color{variant.colorVariants.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <ChevronDown className={`transition ${expandedSizeIndex === sizeIdx ? 'rotate-180' : ''}`} />
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); removeSize(sizeIdx); }}
                        className="text-red-600 hover:text-red-800"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  </button>

                  {expandedSizeIndex === sizeIdx && (
                    <div className="p-6 space-y-6">
                      <div>
                        <p className="font-medium mb-4">Select Colors</p>
                        <div className="grid grid-cols-5 md:grid-cols-7 lg:grid-cols-10 gap-3">
                          {AVAILABLE_COLORS.map(c => {
                            const selected = variant.colorVariants.some(cv => cv.color === c.name);
                            return (
                              <div
                                key={c.name}
                                onClick={() => toggleColor(sizeIdx, c.name)}
                                className={`flex flex-col items-center p-3 rounded-lg border-2 cursor-pointer transition ${
                                  selected ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-gray-400'
                                }`}
                              >
                                <div className="w-8 h-8 rounded-full border-2 border-white shadow" style={{ backgroundColor: c.hex }} />
                                <span className="text-xs mt-1">{c.name}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {variant.colorVariants.length > 0 && (
                        <div>
                          <p className="font-medium mb-3">Stock per Color</p>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {variant.colorVariants.map((cv, cIdx) => (
                              <div key={cIdx}>
                                <div className="flex items-center gap-2 mb-2">
                                  <div className="w-5 h-5 rounded-full border" style={{ backgroundColor: AVAILABLE_COLORS.find(x => x.name === cv.color)?.hex || '#000' }} />
                                  <span className="text-sm font-medium">{cv.color}</span>
                                </div>
                                <input
                                  type="number"
                                  min="0"
                                  value={cv.stock}
                                  onChange={e => updateStock(sizeIdx, cIdx, e.target.value)}
                                  className="w-full px-3 py-2 border rounded-lg"
                                  placeholder="0"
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
            {errors.variants && <p className="text-red-500 text-sm mt-4">{errors.variants}</p>}
          </div>

          {/* Submit */}
          <div className="flex gap-4 pt-8">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 py-4 border border-gray-300 rounded-xl font-semibold hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-4 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-3"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" /> Updating...
                </>
              ) : (
                'Update Product'
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}