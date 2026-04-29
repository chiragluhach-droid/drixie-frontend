/**
 * Category Service
 * Handles fetching categories and subcategories
 */

import { httpClient, logger } from '@/src/shared/services';
import { API_ENDPOINTS } from '@/src/config';
import type {
  FetchCategoriesResponse,
  FetchSubcategoriesRequest,
  FetchSubcategoriesResponse,
  BaseApiResponse,
} from '@/src/shared/types';

class CategoryService {
  /**
   * Fetch all categories
   * @returns Promise with list of categories
   */
  async fetchCategories(): Promise<BaseApiResponse<FetchCategoriesResponse>> {
    try {
      logger.info('CategoryService: Fetching categories');

      const response = await httpClient.post<FetchCategoriesResponse>(
        API_ENDPOINTS.CATEGORY.FETCH
      );

      logger.info('CategoryService: Categories fetched successfully');

      return {
        success: response.data.txn || false,
        message: response.data.msg || 'Categories fetched successfully',
        data: response.data,
      };
    } catch (error: any) {
      logger.error('CategoryService: Failed to fetch categories', error);

      // Extract the actual error message from the server response
      const errorMessage = error?.data?.msg || error?.response?.data?.msg || error?.message || 'Failed to fetch categories. Please try again.';

      return {
        success: false,
        message: errorMessage,
      };
    }
  }

  /**
   * Fetch subcategories for a specific category
   * @param ctgid Category ID
   * @returns Promise with list of subcategories
   */
  async fetchSubcategories(ctgid: number): Promise<BaseApiResponse<FetchSubcategoriesResponse>> {
    try {
      logger.info('CategoryService: Fetching subcategories');

      const payload: FetchSubcategoriesRequest = { ctgid };

      const response = await httpClient.post<FetchSubcategoriesResponse>(
        API_ENDPOINTS.CATEGORY.FETCH_SUBCATEGORY,
        payload
      );

      logger.info('CategoryService: Subcategories fetched successfully');

      return {
        success: response.data.txn || false,
        message: response.data.msg || 'Subcategories fetched successfully',
        data: response.data,
      };
    } catch (error: any) {
      logger.error('CategoryService: Failed to fetch subcategories', error);

      // Extract the actual error message from the server response
      const errorMessage = error?.data?.msg || error?.response?.data?.msg || error?.message || 'Failed to fetch subcategories. Please try again.';

      return {
        success: false,
        message: errorMessage,
      };
    }
  }
}

export const categoryService = new CategoryService();
export default categoryService;
