/**
 * Query Service
 * Handles query/request creation and fetching
 */

import { httpClient, logger, storageService } from '@/src/shared/services';
import { API_ENDPOINTS, appConfig } from '@/src/config';
import { NativeModules, Platform } from 'react-native';
import type {
  CreateQueryRequest,
  CreateQueryResponse,
  FetchAllQueriesResponse,
  FetchTrackRequest,
  FetchTrackResponse,
  UploadAttachmentResponse,
  BaseApiResponse,
} from '@/src/shared/types';

class QueryService {
  /**
   * Create a new query/request
   * @param descrip Description of the query
   * @param catagoryid Category ID
   * @returns Promise with success status
   */
  async createQuery(
    descrip: string,
    catagoryid: string
  ): Promise<BaseApiResponse<CreateQueryResponse>> {
    try {
      logger.info('QueryService: Creating query');

      const payload: CreateQueryRequest = {
        descrip,
        catagoryid,
      };

      const response = await httpClient.post<CreateQueryResponse>(
        API_ENDPOINTS.QUERY.CREATE,
        payload
      );

      logger.info('QueryService: Query created successfully');

      return {
        success: response.data.txn || false,
        message: response.data.msg || 'Query created successfully',
        data: response.data,
      };
    } catch (error: any) {
      logger.error('QueryService: Failed to create query', error);

      // Extract the actual error message from the server response
      const errorMessage = error?.data?.msg || error?.response?.data?.msg || error?.message || 'Failed to create query. Please try again.';

      return {
        success: false,
        message: errorMessage,
      };
    }
  }

  /**
   * Upload attachment for a query
   * @param attachment File data for upload
   * @param queryid Query ID
   */
  async uploadAttachment(
    attachment: { uri: string; name: string; type: string; file?: File | Blob },
    queryid: string
  ): Promise<BaseApiResponse<UploadAttachmentResponse>> {
    try {
      logger.info('QueryService: Uploading attachment');

      const normalizedUri =
        attachment.uri.startsWith('content://') || attachment.uri.startsWith('file://')
          ? attachment.uri
          : `file://${attachment.uri}`;
      const canUseRnBlob =
        Platform.OS === 'android' &&
        !attachment.file &&
        !!(NativeModules.ReactNativeBlobUtil || NativeModules.RNFetchBlob);
      if (canUseRnBlob) {
        let RNBlobUtil: any = null;
        try {
          const mod = await import('react-native-blob-util');
          RNBlobUtil = (mod as any)?.default ?? mod;
        } catch (importError) {
          logger.warn('QueryService: react-native-blob-util unavailable', importError);
          RNBlobUtil = null;
        }

        if (
          RNBlobUtil &&
          typeof RNBlobUtil.fetch === 'function' &&
          typeof RNBlobUtil.wrap === 'function'
        ) {
          const token = await storageService.get('authToken');
          const url = `${appConfig.api.baseUrl}${API_ENDPOINTS.QUERY.UPLOAD_ATTACHMENT}`;
          const response = await RNBlobUtil.fetch(
            'POST',
            url,
            {
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
              'Content-Type': 'multipart/form-data',
            },
            [
              {
                name: 'file',
                filename: attachment.name,
                type: attachment.type,
                data: RNBlobUtil.wrap(normalizedUri),
              },
              { name: 'queryid', data: queryid },
            ]
          );
          const raw = response.data;
          const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;

          return {
            success: parsed?.txn || false,
            message: parsed?.msg || 'Attachment uploaded successfully',
            data: parsed,
          };
        }
      }

      const formData = new FormData();
      if (attachment.file) {
        formData.append('file', attachment.file, attachment.name);
      } else {
        formData.append('file', {
          uri: normalizedUri,
          name: attachment.name,
          type: attachment.type,
        } as any);
      }
      formData.append('queryid', queryid);

      const token = await storageService.get('authToken');
      const uploadUrl = `${appConfig.api.baseUrl}${API_ENDPOINTS.QUERY.UPLOAD_ATTACHMENT}`;
      const uploadResponse = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      });
      const raw = await uploadResponse.text();
      const parsed = raw ? (JSON.parse(raw) as UploadAttachmentResponse) : ({} as UploadAttachmentResponse);

      return {
        success: parsed?.txn || false,
        message: parsed?.msg || 'Attachment uploaded successfully',
        data: parsed,
      };
    } catch (error: any) {
      logger.error('QueryService: Failed to upload attachment', error);

      const errorMessage = error?.data?.msg || error?.response?.data?.msg || error?.message || 'Failed to upload attachment. Please try again.';

      return {
        success: false,
        message: errorMessage,
      };
    }
  }

  /**
   * Fetch signed attachment URL
   * @param atid Attachment ID
   * @param queryid Query ID
   */
  async fetchAttachmentSign(
    atid: string,
    queryid: string
  ): Promise<BaseApiResponse<{ url?: string; signedUrl?: string }>> {
    try {
      logger.info('QueryService: Fetching attachment sign URL');

      const response = await httpClient.post<{ txn: boolean; msg: string; data?: any }>(
        API_ENDPOINTS.QUERY.FETCH_ATTACHMENT_SIGN,
        { atid, queryid }
      );

      return {
        success: response.data.txn || false,
        message: response.data.msg || 'Attachment URL fetched successfully',
        data: response.data.data,
      };
    } catch (error: any) {
      logger.error('QueryService: Failed to fetch attachment URL', error);

      const errorMessage = error?.data?.msg || error?.response?.data?.msg || error?.message || 'Failed to fetch attachment URL. Please try again.';

      return {
        success: false,
        message: errorMessage,
      };
    }
  }

  /**
   * Fetch all queries for the current user
   * @returns Promise with list of queries
   */
  async fetchAllQueries(): Promise<BaseApiResponse<FetchAllQueriesResponse>> {
    try {
      logger.info('QueryService: Fetching all queries');

      const response = await httpClient.post<FetchAllQueriesResponse>(
        API_ENDPOINTS.QUERY.FETCH_ALL
      );

      logger.info('QueryService: Queries fetched successfully');

      return {
        success: response.data.txn || false,
        message: response.data.msg || 'Queries fetched successfully',
        data: response.data,
      };
    } catch (error: any) {
      logger.error('QueryService: Failed to fetch queries', error);

      // Extract the actual error message from the server response
      const errorMessage = error?.data?.msg || error?.response?.data?.msg || error?.message || 'Failed to fetch queries. Please try again.';

      return {
        success: false,
        message: errorMessage,
      };
    }
  }

  /**
   * Fetch tracking details for a specific query
   * @param quid Query ID
   * @returns Promise with tracking history
   */
  async fetchTrack(quid: string): Promise<BaseApiResponse<FetchTrackResponse>> {
    try {
      logger.info('QueryService: Fetching tracking details');

      const payload: FetchTrackRequest = {
        quid,
      };

      const response = await httpClient.post<FetchTrackResponse>(
        API_ENDPOINTS.QUERY.FETCH_TRACK,
        payload
      );

      logger.info('QueryService: Tracking details fetched successfully');

      return {
        success: response.data.txn || false,
        message: response.data.msg || 'Tracking history fetched successfully',
        data: response.data,
      };
    } catch (error: any) {
      logger.error('QueryService: Failed to fetch tracking details', error);

      // Extract the actual error message from the server response
      const errorMessage = error?.data?.msg || error?.response?.data?.msg || error?.message || 'Failed to fetch tracking details. Please try again.';

      return {
        success: false,
        message: errorMessage,
      };
    }
  }
}

export const queryService = new QueryService();
export default queryService;
