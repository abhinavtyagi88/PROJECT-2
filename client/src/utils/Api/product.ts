import { api } from './index';

// Product API endpoints
export const product = {
    /**
     * Fetch all products
     * @returns {Promise<Array>}
     */
    fetchAll: async () => {
        return await api.get('/products');
    },

    /**
     * Fetch a product by ID
     * @param {string} id
     * @returns {Promise<Object>}
     */
    fetchById: async (id) => {
        return await api.get(`/products/${id}`);
    },

    /**
     * Create a new product
     * @param {object} productData
     * @returns {Promise<Object>}
     */
    create: async (productData) => {
        return await api.post('/products', productData);
    },

    /**
     * Update a product by ID
     * @param {string} id
     * @param {object} productData
     * @returns {Promise<Object>}
     */
    update: async (id, productData) => {
        return await api.put(`/products/${id}`, productData);
    },

    /**
     * Delete a product by ID
     * @param {string} id
     * @returns {Promise<Object>}
     */
    delete: async (id) => {
        return await api.delete(`/products/${id}`);
    }
};
