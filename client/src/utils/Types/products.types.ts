export interface UserRef {
  _id: string;
  email: string;
}

export interface ColorVariant {
  color: string;
  stock: number;
}

export interface Variant {
  size: string;
  colorVariants: ColorVariant[];
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number | null;
  tags?: string[];
  category: string;
  images: string[];
  variants?: Variant[];
  isActive: boolean;
  createdBy: UserRef;
  updatedBy: UserRef;
  createdAt: string;
  updatedAt: string;
  __v: number;

  // Optional legacy field (some products still have a flat stock)
  stock?: number;
}

export interface ProductListResponse {
  data: Product[];
  pagination: {
    total: number;
    page: number;
    pages: number;
  };
  success: boolean;
}

export interface ProductDetailResponse {
  data: Product;
  success: boolean;
}