import { api } from './index';
import type { Product } from '../Types/products.types';

interface ProductListResponse {
  success: boolean;
  data: Product[];
  pagination: {
    total: number;
    page: number;
    pages: number;
  };
}

export const productApi = {
  // GET /products
  fetchAll: async (): Promise<Product[]> => {
    const response = await api.get<ProductListResponse>('/products');
    return response.data; // works correctly now
  },

  // GET /products/:id
  fetchById: async (id: string): Promise<Product> => {
    const response = await api.get<{ success: boolean; data: Product }>(`/products/${id}`);
    return response.data;
  },

  // POST /products
  create: async (
    productData: Omit<Product, '_id' | 'createdAt' | 'updatedAt' | '__v' | 'createdBy' | 'updatedBy'>
  ): Promise<Product> => {
    const response = await api.post<{ success: boolean; data: Product }>('/products', productData);
    return response.data;
  },

  // PUT /products/:id
  update: async (
    id: string,
    productData: Partial<Omit<Product, '_id' | 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt' | '__v'>>
  ): Promise<Product> => {
    const response = await api.put<{ success: boolean; data: Product }>(`/products/${id}`, productData);
    return response.data;
  },

  // DELETE /products/:id
  delete: async (id: string): Promise<{ deletedId: string }> => {
    const response = await api.delete<{ success: boolean; data: { deletedId: string } }>(
      `/products/${id}`
    );
    return response.data;
  },

  // GET /products/tags
  fetchTags: async (): Promise<string[]> => {
    const response = await api.get<{ success: boolean; data: string[] }>('/products/tags');
    return response.data;
  },
};
