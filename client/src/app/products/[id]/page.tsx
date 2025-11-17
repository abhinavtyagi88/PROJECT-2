"use client";

import { useEffect, useState } from "react";
import { Star, Heart, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { product as productAPI } from "@/utils/Api/product";
import { useParams } from "next/navigation";

export default function ProductViewPage() {
  const { id } = useParams();
  const [product, setProduct] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);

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

  const getColorHex = (colorName: string) => {
    return AVAILABLE_COLORS.find(c => c.name === colorName)?.hex || '#000000';
  };

  const getAvailableSizes = () => {
    if (!product?.variants) return [];
    return product.variants.map((variant: any) => variant.size);
  };

  const getAvailableColors = () => {
    if (!product?.variants) return [];
    const colors = new Set<string>();
    product.variants.forEach((variant: any) => {
      variant.colorVariants.forEach((colorVariant: any) => {
        colors.add(colorVariant.color);
      });
    });
    return Array.from(colors);
  };

  const getColorsForSize = (size: string) => {
    if (!product?.variants) return [];
    const variant = product.variants.find((v: any) => v.size === size);
    return variant ? variant.colorVariants.map((cv: any) => cv.color) : [];
  };

  const getStockForVariant = (size: string, color: string) => {
    if (!product?.variants) return 0;
    const variant = product.variants.find((v: any) => v.size === size);
    if (!variant) return 0;
    const colorVariant = variant.colorVariants.find((cv: any) => cv.color === color);
    return colorVariant ? colorVariant.stock : 0;
  };

  const cleanTag = (tag: string) => {
    return tag.replace(/[\[\]"]/g, '');
  };

  useEffect(() => {
    async function load() {
      const data = await productAPI.fetchById(id);
      setProduct(data.data);
      
      if (data?.variants?.length > 0) {
        const firstVariant = data.variants[0];
        setSelectedSize(firstVariant.size);
        if (firstVariant.colorVariants.length > 0) {
          setSelectedColor(firstVariant.colorVariants[0].color);
        }
      }
    }
    load();
  }, [id]);

  const handleSizeChange = (size: string) => {
    setSelectedSize(size);
    const colorsForSize = getColorsForSize(size);
    if (colorsForSize.length > 0 && !colorsForSize.includes(selectedColor)) {
      setSelectedColor(colorsForSize[0]);
    }
  };

  const relatedProducts = [
    {
      id: 1,
      name: "Black Off-Shoulder Top",
      price: 59.99,
      image: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-7ZpKlA76eukRCZE0RpwXIJKnldpuGX.png",
      discount: "30% OFF",
      rating: 5,
    },
    {
      id: 2,
      name: "Blue Summer Dress",
      price: 89.99,
      image: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-7ZpKlA76eukRCZE0RpwXIJKnldpuGX.png",
      discount: "",
      rating: 5,
    },
    {
      id: 3,
      name: "White Casual Shirt",
      price: 49.99,
      image: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-7ZpKlA76eukRCZE0RpwXIJKnldpuGX.png",
      discount: "",
      rating: 5,
    },
  ];

  if (!product) {
    return (
      <main className="py-20 text-center text-xl font-semibold">
        Loading product...
      </main>
    );
  }

  const availableSizes = getAvailableSizes();
  const availableColors = getAvailableColors();
  const currentStock = getStockForVariant(selectedSize, selectedColor);

  return (
    <main className="min-h-screen bg-background">
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-4">
              <div className="rounded-xl overflow-hidden bg-muted h-96 md:h-[500px] relative group">
                <img
                  src={product.images?.[currentImageIndex] || "/placeholder.svg"}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex gap-3 overflow-x-auto">
                {product.images?.map((image: string, index: number) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 transition ${
                      currentImageIndex === index
                        ? "ring-2 ring-primary"
                        : "opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={image || "/placeholder.svg"}
                      alt={`View ${index}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <div className="flex flex-wrap gap-2 mb-3">
                  {product.tags?.map((tag: string, index: number) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-muted text-muted-foreground rounded-full text-xs font-medium"
                    >
                      {cleanTag(tag)}
                    </span>
                  ))}
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                    {product.category}
                  </span>
                </div>

                <h1 className="text-4xl font-bold mb-4">{product.name}</h1>

                <div className="flex items-center gap-2 mb-4">
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={20}
                        className="fill-yellow-400 text-yellow-400"
                      />
                    ))}
                  </div>
                  <span className="text-muted-foreground">
                    (No reviews yet)
                  </span>
                </div>

                <div className="flex items-baseline gap-3 mb-6">
                  <span className="text-3xl font-bold text-primary">
                    ${product.price}
                  </span>
                  {product.originalPrice && (
                    <>
                      <span className="text-xl text-muted-foreground line-through">
                        ${product.originalPrice}
                      </span>
                      <span className="text-sm font-medium text-red-500 bg-red-50 px-3 py-1 rounded">
                        Save ${(product.originalPrice - product.price).toFixed(2)}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <p className="text-muted-foreground leading-relaxed">
                {product.description}
              </p>

              {availableSizes.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="font-semibold">Size</label>
                    {selectedSize && (
                      <span className="text-sm text-muted-foreground">
                        Available: {currentStock} items
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {availableSizes.map((size: string) => (
                      <button
                        key={size}
                        onClick={() => handleSizeChange(size)}
                        className={`px-4 py-2 rounded-lg border transition ${
                          selectedSize === size
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border hover:border-primary"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selectedSize && getColorsForSize(selectedSize).length > 0 && (
                <div className="space-y-3">
                  <label className="font-semibold">Color</label>
                  <div className="flex gap-3 flex-wrap">
                    {getColorsForSize(selectedSize).map((color: string) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition ${
                          selectedColor === color
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border hover:border-primary"
                        }`}
                      >
                        <div
                          className="w-4 h-4 rounded-full border border-gray-300"
                          style={{ backgroundColor: getColorHex(color) }}
                        />
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <label className="font-semibold">Quantity</label>
                <div className="flex items-center gap-4 w-fit">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 rounded-lg border border-border hover:bg-muted transition flex items-center justify-center"
                    disabled={quantity <= 1}
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-semibold">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 rounded-lg border border-border hover:bg-muted transition flex items-center justify-center"
                    disabled={quantity >= currentStock}
                  >
                    +
                  </button>
                </div>
                {currentStock > 0 && (
                  <p className="text-sm text-muted-foreground">
                    {currentStock} items available
                  </p>
                )}
              </div>

              <div className="flex gap-4 pt-6">
                <button 
                  className="flex-1 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!selectedSize || !selectedColor || currentStock === 0}
                >
                  <ShoppingCart size={20} />
                  {currentStock === 0 ? 'Out of Stock' : 'Add To Cart'}
                </button>
                <button
                  onClick={() => setIsFavorite(!isFavorite)}
                  className={`px-6 py-3 rounded-lg font-semibold border transition ${
                    isFavorite
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:border-primary"
                  }`}
                >
                  <Heart
                    size={20}
                    className={isFavorite ? "fill-current" : ""}
                  />
                </button>
              </div>

              <Link
                href={`/products/${product._id}/edit`}
                className="block w-full px-6 py-2 text-center bg-muted text-foreground rounded-lg font-semibold hover:opacity-80 transition"
              >
                Edit Product
              </Link>

              <div className="pt-6 border-t border-border">
                <h3 className="font-semibold mb-2">Product Details</h3>
                <div className="text-sm text-muted-foreground space-y-1">
                  <p>Category: {product.category}</p>
                  <p>Created: {new Date(product.createdAt).toLocaleDateString()}</p>
                  <p>Status: {product.isActive ? 'Active' : 'Inactive'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-12">People Also Loved</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {relatedProducts.map((item) => (
              <div key={item.id} className="group cursor-pointer">
                <div className="rounded-xl overflow-hidden h-64 bg-muted mb-4 relative">
                  <img
                    src={item.image || "/placeholder.svg"}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                  {item.discount && (
                    <span className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                      {item.discount}
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-lg mb-2">{item.name}</h3>
                <div className="flex gap-1 mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className="fill-yellow-400 text-yellow-400"
                    />
                  ))}
                </div>
                <p className="text-2xl font-bold text-primary">${item.price}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}