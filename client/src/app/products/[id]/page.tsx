"use client";

import { useEffect, useState } from "react";
import { Star, Heart, ShoppingCart } from "lucide-react";
import { useParams } from "next/navigation";
import { productApi } from "@/utils/Api/product";
import type { Product } from "@/utils/Types/products.types";

const Toast = ({ message, type = "success" }: { message: string; type?: "success" | "error" | "info" }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  const bgColor = type === "success" ? "bg-green-500" : type === "error" ? "bg-red-500" : "bg-blue-500";

  return (
    <div className={`fixed bottom-4 right-4 ${bgColor} text-white px-4 py-3 rounded-lg shadow-lg animate-slide-up z-50`}>
      {message}
    </div>
  );
};

const AVAILABLE_COLORS = [
  { name: "Red", hex: "#EF4444" },
  { name: "Crimson", hex: "#DC143C" },
  { name: "Pink", hex: "#EC4899" },
  { name: "Blue", hex: "#3B82F6" },
  { name: "Navy", hex: "#001F3F" },
  { name: "Cyan", hex: "#06B6D4" },
  { name: "Green", hex: "#10B981" },
  { name: "Emerald", hex: "#059669" },
  { name: "Yellow", hex: "#FBBF24" },
  { name: "Orange", hex: "#F97316" },
  { name: "Purple", hex: "#A855F7" },
  { name: "Black", hex: "#000000" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Gray", hex: "#6B7280" },
] as const;

export default function ProductViewPage() {
  const { id } = useParams() as { id: string };

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cartItems, setCartItems] = useState<Array<{ size: string; color: string; quantity: number }>>([]);

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type });
  };

  const getColorHex = (colorName: string): string => {
    return AVAILABLE_COLORS.find((c) => c.name === colorName)?.hex ?? "#000000";
  };

  const getAvailableSizes = (): string[] => {
    if (!product?.variants?.length) return [];
    return product.variants
      .filter((v) => v.colorVariants.some((cv) => cv.stock > 0))
      .map((v) => v.size);
  };

  const getColorsForSize = (size: string): string[] => {
    if (!product?.variants) return [];
    const variant = product.variants.find((v) => v.size === size);
    return variant ? variant.colorVariants.filter((cv) => cv.stock > 0).map((cv) => cv.color) : [];
  };

  const getStockForVariant = (size: string, color: string): number => {
    if (!product?.variants) return 0;
    const variant = product.variants.find((v) => v.size === size);
    if (!variant) return 0;
    const cv = variant.colorVariants.find((c) => c.color === color);
    return cv?.stock ?? 0;
  };

  const cleanTag = (tag: string): string => tag.replace(/[\[\]"]/g, "").trim();

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const data = await productApi.fetchById(id);
        setProduct(data);

        if (data.variants?.length) {
          const availableSizes = data.variants.filter((v) => v.colorVariants.some((cv) => cv.stock > 0));
          if (availableSizes.length > 0) {
            const first = availableSizes[0];
            setSelectedSize(first.size);
            const availableColors = first.colorVariants.filter((cv) => cv.stock > 0);
            if (availableColors.length > 0) {
              setSelectedColor(availableColors[0].color);
            }
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to load product";
        setError(msg);
        showToast(msg, "error");
      } finally {
        setLoading(false);
      }
    }

    if (id) load();
  }, [id]);

  const handleSizeChange = (size: string) => {
    setSelectedSize(size);
    setQuantity(1);
    const colors = getColorsForSize(size);
    if (colors.length > 0 && !colors.includes(selectedColor)) {
      setSelectedColor(colors[0]);
    }
  };

  const handleAddToCart = () => {
    if (!selectedSize || !selectedColor) {
      showToast("Please select size and color", "error");
      return;
    }

    const stock = getStockForVariant(selectedSize, selectedColor);
    if (stock === 0) {
      showToast("This variant is out of stock", "error");
      return;
    }

    if (quantity > stock) {
      showToast(`Only ${stock} items available`, "error");
      return;
    }

    const existingIndex = cartItems.findIndex((i) => i.size === selectedSize && i.color === selectedColor);

    let updated: typeof cartItems;
    if (existingIndex !== -1) {
      const newQty = cartItems[existingIndex].quantity + quantity;
      if (newQty > stock) {
        showToast(`Only ${stock - cartItems[existingIndex].quantity} more can be added`, "error");
        return;
      }
      updated = cartItems.map((item, i) => (i === existingIndex ? { ...item, quantity: newQty } : item));
    } else {
      updated = [...cartItems, { size: selectedSize, color: selectedColor, quantity }];
    }

    setCartItems(updated);
    showToast(`Added ${quantity} × ${selectedSize} ${selectedColor}`, "success");
    setQuantity(1);
  };

  const handleFavorite = () => {
    setIsFavorite((v) => !v);
    showToast(isFavorite ? "Removed from favorites" : "Added to favorites");
  };

  if (loading) {
    return <main className="py-20 text-center text-xl font-semibold">Loading product...</main>;
  }

  if (error || !product) {
    return (
      <main className="py-20 text-center">
        <div className="max-w-md mx-auto">
          <h1 className="text-2xl font-bold text-red-600 mb-2">Product Not Found</h1>
          <p className="text-gray-600">{error || "Unable to load the product."}</p>
        </div>
      </main>
    );
  }

  const availableSizes = getAvailableSizes();
  const colorsForSelectedSize = selectedSize ? getColorsForSize(selectedSize) : [];
  const currentStock = getStockForVariant(selectedSize, selectedColor);

  return (
    <main className="min-h-screen bg-background">
      {toast && <Toast message={toast.message} type={toast.type as any} />}

      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-4">
              <div className="rounded-xl overflow-hidden bg-gray-100 h-96 md:h-[500px] relative group">
                <img
                  src={product.images?.[currentImageIndex] ?? "/placeholder.svg"}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex gap-3 overflow-x-auto pb-2">
                {product.images?.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentImageIndex(i)}
                    className={`w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 transition ${
                      currentImageIndex === i ? "ring-2 ring-blue-500" : "opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={img ?? "/placeholder.svg"} alt={`Thumbnail ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <div className="flex flex-wrap gap-2 mb-3">
                  {product.tags?.map((tag, i) => (
                    <span key={i} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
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
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star key={i} size={20} className="fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <span className="text-gray-500">(No reviews yet)</span>
                </div>

                <div className="flex items-baseline gap-3 mb-6">
                  <span className="text-3xl font-bold text-blue-600">${product.price}</span>
                  {product.originalPrice != null && (
                    <>
                      <span className="text-xl text-gray-400 line-through">${product.originalPrice}</span>
                      <span className="text-sm font-medium text-red-500 bg-red-50 px-3 py-1 rounded">
                        Save ${(product.originalPrice - product.price).toFixed(2)}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <p className="text-gray-600 leading-relaxed">{product.description}</p>

              {availableSizes.length > 0 ? (
                <>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="font-semibold">Size</label>
                      {selectedSize && <span className="text-sm text-gray-500">Available: {currentStock}</span>}
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {availableSizes.map((size) => (
                        <button
                          key={size}
                          onClick={() => handleSizeChange(size)}
                          className={`px-4 py-2 rounded-lg border transition ${
                            selectedSize === size
                              ? "border-blue-500 bg-blue-500 text-white"
                              : "border-gray-300 hover:border-blue-500"
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  {selectedSize && colorsForSelectedSize.length > 0 && (
                    <div className="space-y-3">
                      <label className="font-semibold">Color</label>
                      <div className="flex gap-3 flex-wrap">
                        {colorsForSelectedSize.map((color) => (
                          <button
                            key={color}
                            onClick={() => {
                              setSelectedColor(color);
                              setQuantity(1);
                            }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition ${
                              selectedColor === color
                                ? "border-blue-500 bg-blue-500 text-white"
                                : "border-gray-300 hover:border-blue-500"
                            }`}
                          >
                            <div className="w-4 h-4 rounded-full border border-gray-300" style={{ backgroundColor: getColorHex(color) }} />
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
                        className="w-10 h-10 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={quantity <= 1}
                      >
                        −
                      </button>
                      <span className="w-12 text-center font-semibold">{quantity}</span>
                      <button
                        onClick={() => quantity < currentStock && setQuantity(quantity + 1)}
                        className="w-10 h-10 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={quantity >= currentStock}
                      >
                        +
                      </button>
                    </div>
                    {currentStock > 0 && <p className="text-sm text-gray-500">{currentStock} items available</p>}
                  </div>

                  <div className="flex gap-4 pt-6">
                    <button
                      onClick={handleAddToCart}
                      className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 flex items-center justify-center gap-2 disabled:opacity-50"
                      disabled={!selectedSize || !selectedColor || currentStock === 0}
                    >
                      <ShoppingCart size={20} />
                      {currentStock === 0 ? "Out of Stock" : "Add to Cart"}
                    </button>
                    <button
                      onClick={handleFavorite}
                      className={`px-6 py-3 rounded-lg font-semibold border transition ${
                        isFavorite ? "border-blue-500 bg-blue-50 text-blue-600" : "border-gray-300 hover:border-blue-500"
                      }`}
                    >
                      <Heart size={20} className={isFavorite ? "fill-current" : ""} />
                    </button>
                  </div>
                </>
              ) : (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 font-semibold">Out of Stock</p>
                  <p className="text-red-500 text-sm">This product is currently unavailable</p>
                </div>
              )}

              {cartItems.length > 0 && (
                <div className="pt-6 border-t border-gray-300">
                  <h3 className="font-semibold mb-3">Items in Cart</h3>
                  <div className="flex flex-wrap gap-2">
                    {cartItems.map((item, i) => (
                      <div key={i} className="flex items-center gap-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg">
                        <span className="text-sm font-medium">
                          {item.size} - {item.color}
                        </span>
                        <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded">x{item.quantity}</span>
                        <button
                          onClick={() => {
                            setCartItems(cartItems.filter((_, idx) => idx !== i));
                            showToast("Removed from cart", "success");
                          }}
                          className="text-red-500 hover:text-red-700 font-bold text-sm"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-6 border-t border-gray-300">
                <h3 className="font-semibold mb-2">Product Details</h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>Category: {product.category}</p>
                  <p>Created: {new Date(product.createdAt).toLocaleDateString()}</p>
                  <p>Status: {product.isActive ? "Active" : "Inactive"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}