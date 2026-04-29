/**
 * API Endpoints Configuration
 * Centralized API endpoint definitions
 */

export const API_ENDPOINTS = {
  AUTH: {
    SEND_OTP: '/user/signin/otp',
    VERIFY_OTP: '/user/otp/sign/submit',
    LOGOUT: '/user/logout',
    REFRESH_TOKEN: '/user/refresh',
  },
  USER: {
    PROFILE: '/user/profile/fetch',
    UPDATE_PROFILE: '/user/profile/update',
  },
  QUERY: {
    CREATE: '/user/query/create',
    FETCH_ALL: '/user/query/fecthall',
    FETCH_TRACK: '/user/query/fecth/track',
    UPLOAD_ATTACHMENT: '/user/upload/attachments',
    FETCH_ATTACHMENT_SIGN: '/user/fetch/sign/attachments',
  },
  CATEGORY: {
    FETCH: '/user/ctagory/fetch',
    FETCH_SUBCATEGORY: '/user/sub/ctagory/fetch',
  },
  REQUESTS: {
    CREATE: '/requests/create',
    LIST: '/requests',
    DETAILS: '/requests/:id',
    TRACK: '/requests/:id/track',
  },
  NOTIFICATIONS: {
    LIST: '/notifications',
    MARK_READ: '/notifications/:id/read',
    MARK_ALL_READ: '/notifications/read-all',
  },
  COMMUNITY: {
    POSTS: '/community/posts',
    NEWS: '/community/news',
  },
} as const;

export default API_ENDPOINTS;
