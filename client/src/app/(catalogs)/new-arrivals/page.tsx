'use client';
import { productApi } from '@/utils/Api/product';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/Authcontext';
import { Heart, Edit3, Trash2, Eye } from 'lucide-react'
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button'

interface ColorVariant {
  color: string;
  stock: number;
}

interface Variant {
  size: string;
  colorVariants: ColorVariant[];
}

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number | null;
  tags: string[];
  category: string;
  images: string[];
  variants: Variant[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ProductsResponse {
  success: boolean;
  data: Product[];
  pagination: {
    total: number;
    page: number;
    pages: number;
  };
}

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

export default function ProductsGrid() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isAdmin, user } = useAuth();
  const router = useRouter();

  console.log("######", user);
  
  

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productApi.fetchAll();
      console.log("##############################",response);
      
      const data = response;
      
      // normalize incoming products to ensure tags is always an array
      // response may be an array of products or an object with a `data` property
      const rawProducts = Array.isArray(data) ? data : (data ?? []);
      setProducts((rawProducts as any[]).map((p: any) => ({ ...p, tags: p.tags ?? [] })));
      // if (data.success) {
      // } else {
      //   throw new Error('Failed to load products');
      // }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getColorHex = (colorName: string) => {
    return AVAILABLE_COLORS.find(c => c.name === colorName)?.hex || '#000000';
  };

  const getAvailableColors = (product: Product) => {
    const colors = new Set<string>();
    product.variants.forEach(variant => {
      variant.colorVariants.forEach(colorVariant => {
        colors.add(colorVariant.color);
      });
    });
    return Array.from(colors);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error: {error}</p>
          <button
            onClick={fetchProducts}
            className="px-6 py-2 bg-gray-900 text-white rounded-full hover:bg-gray-800 transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-white relative">
      <nav className="border-b border-gray-100 bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-6 flex items-center justify-between">
          <div className="text-2xl font-serif tracking-tight">New Arrivals</div>
            {/* <p className="text-gray-500 mt-2">Discover our latest collection</p> */}
          <div className="flex items-center gap-8">
            <button className="text-gray-600 hover:text-gray-900 transition text-sm">
              Filters
            </button>
            <button className="text-gray-600 hover:text-gray-900 transition text-sm">
              Sort
            </button>
          </div>
        </div>
      </nav>

      <section className="py-4">
        <div className="max-w-7xl mx-auto px-4">
         
          {products?.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-500 text-lg">No products found</p>
              <p className="text-gray-400 mt-2">Create your first product to get started</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {products?.map((product) => (
                <div
                  key={product._id}
                  className="group shadow-sm rounded-lg"
                >
                  <div className="relative mb-4 overflow-hidden bg-gray-100 aspect-square ">
                    <img
                      src={product.images[0] || "/placeholder.svg"}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    
                    {product.originalPrice && (
                      <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 text-xs font-semibold">
                        SALE
                      </div>
                    )}

                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                      <button className="bg-white text-gray-900 p-3 rounded-full hover:bg-gray-100 transition transform hover:scale-110" onClick={()=>{router.push(`products/${product._id}`)}}>
                        <Eye size={20} />
                      </button>
                      {
                        user?.role ==="admin" && 
                            <div>
                                <button className="bg-white text-gray-900 p-3 rounded-full hover:bg-gray-100 transition transform hover:scale-110" 
                                  onClick={()=> router.push(`products/${product._id}/edit`)}
                                >
                                  <Edit3 size={20} />
                                </button>
                                <button className="bg-white text-gray-900 p-3 rounded-full hover:bg-gray-100 transition transform hover:scale-110">
                                  <Trash2 size={20} />
                                </button>
                            </div>
                        }
                      <button className="bg-white text-gray-900 p-3 rounded-full hover:bg-gray-100 transition transform hover:scale-110">
                        <Heart size={20} />
                      </button>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-medium p-3 text-gray-900 group-hover:text-gray-600 transition text-base line-clamp-2">
                      {product.name}
                    </h3>

                    <div className="flex items-center gap-2 m-2 ">
                      <span className="text-lg font-semibold text-gray-900">
                        {formatPrice(product.price)}
                      </span>
                      {product.originalPrice && (
                        <span className="text-sm text-gray-400 line-through">
                          {formatPrice(product.originalPrice)}
                        </span>
                      )}
                    </div>

                    {/* {getAvailableColors(product).length > 0 && (
                      <div className="flex gap-2 mt-3">
                        {getAvailableColors(product).slice(0, 5).map((color) => (
                          <div
                            key={color}
                            className="w-5 h-5 rounded-full border border-gray-200 hover:border-gray-400 transition cursor-pointer"
                            style={{ backgroundColor: getColorHex(color) }}
                            title={color}
                          />
                        ))}
                        {getAvailableColors(product).length > 5 && (
                          <div className="w-5 h-5 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center">
                            <span className="text-xs text-gray-500">
                              +{getAvailableColors(product).length - 5}
                            </span>
                          </div>
                        )}
                      </div>
                    )} */}

                    {/* Tags display */}
                    {/* {product.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-3">
                        {product.tags.slice(0, 2).map((tag, index) => (
                          <span
                            key={index}
                            className="text-xs text-gray-500 bg-gray-50 px-2 py-1"
                          >
                            {tag.replace(/[\[\]"]/g, '')}
                          </span>
                        ))}
                      </div>
                    )} */}
                  </div>
                </div>
              ))}
            </div>
          )}

          {products.length > 0 && (
            <div className="mt-16 flex justify-center">
              <div className="flex items-center gap-2">
                {/* <button className="px-4 py-2 text-gray-600 hover:text-gray-900 transition">
                  Previous
                </button>
                <span className="px-4 py-2 text-gray-600">
                  Page 1 of 1
                </span>
                <button className="px-4 py-2 text-gray-600 hover:text-gray-900 transition">
                  Next
                </button> */}
              </div>
            </div>
          )}
        </div>
      </section>
      <div className=''>
      
      </div>
      { user?.role==='admin' && <Button className = "fixed bottom-10 right-10" onClick= {()=>router.push('/products/add-new')}>Add new Item</Button>}

    </main>
  );
}
