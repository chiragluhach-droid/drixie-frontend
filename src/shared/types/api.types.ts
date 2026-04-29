/**
 * API Types
 * TypeScript interfaces for all API requests and responses
 */

// ============================================
// Base Response Types
// ============================================

export interface BaseApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  txn?: boolean;
}

export interface ApiError {
  type: 'server_error' | 'network_error' | 'timeout_error' | 'unknown_error';
  status?: number;
  message: string;
  code?: string;
  data?: any;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// ============================================
// Auth Types
// ============================================

export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  studentId?: string;
  department?: string;
  year?: string;
}

export interface LoginCredentials {
  username: string;
  otp: string;
}

export interface SendOTPRequest {
  stdid: string;        // Backend expects 'stdid' not 'username'
  deviceid: string;     // Backend expects 'deviceid' not 'deviceId'
  ltd: string;          // Backend expects 'ltd' not 'latitude'
  lgntd: string;        // Backend expects 'lgntd' not 'longitude'
}

export interface SendOTPResponse {
  msg: string;          // API returns 'msg' not 'message'
  txn: boolean;         // API returns 'txn' not 'success'
  cooldownSeconds?: number;
}

export interface LoginRequest {
  stdid: string;        // Backend expects 'stdid' not 'username'
  otp: string;
  deviceid: string;     // Backend expects 'deviceid' not 'deviceId'
  ltd: string;          // Backend expects 'ltd' not 'latitude'
  lgntd: string;        // Backend expects 'lgntd' not 'longitude'
}

export interface LoginResponse {
  msg: string;          // API returns 'msg' not 'message'
  txn: boolean;         // API returns 'txn' not 'success'
  data: string;         // API returns token as string in 'data' field
}

export interface LoginSuccessData {
  token: string;
  user?: User;
}

export interface AuthToken {
  token: string;
  expiresAt: string;
}

// ============================================
// Request Types
// ============================================

export interface Category {
  id: string;
  name: string;
  description?: string;
  icon?: string;
}

export interface Subcategory {
  id: number;
  categoryId: string;
  title: string;
  description: string;
}

export interface CreateRequestPayload {
  description: string;
  categoryId: string;
  subcategoryId: string;
  attachments?: string[];
}

export interface RequestItem {
  id: string;
  userId: string;
  categoryId: string;
  subcategoryId: string;
  title: string;
  description: string;
  status: RequestStatus;
  priority: RequestPriority;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  assignedTo?: string;
  comments?: Comment[];
}

export type RequestStatus = 
  | 'pending' 
  | 'in-progress' 
  | 'resolved' 
  | 'rejected' 
  | 'cancelled';

export type RequestPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Comment {
  id: string;
  requestId: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
}

// ============================================
// Notification Types
// ============================================

export type NotificationType = 
  | 'info' 
  | 'success' 
  | 'warning' 
  | 'error' 
  | 'request_update';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  metadata?: {
    requestId?: string;
    actionUrl?: string;
    [key: string]: any;
  };
}

// ============================================
// Campus News Types
// ============================================

export interface NewsItem {
  id: string;
  title: string;
  text: string;
  imageUrl: any; // Can be require() or URL string
  link?: string;
  publishedAt: string;
}

// ============================================
// Dashboard Types
// ============================================

export interface DashboardData {
  user: User;
  stats: {
    pendingRequests: number;
    resolvedRequests: number;
    notifications: number;
  };
  recentRequests: RequestItem[];
  news: NewsItem[];
}

// ============================================
// Action Items
// ============================================

export interface ActionItem {
  id: string;
  requestId: string;
  title: string;
  description: string;
  dueDate?: string;
  status: 'pending' | 'completed';
  priority: RequestPriority;
}

// ============================================
// File Upload Types
// ============================================

export interface FileUpload {
  uri: string;
  name: string;
  type: string;
  size: number;
}

export interface UploadResponse {
  success: boolean;
  fileUrl?: string;
  message?: string;
}

// ============================================
// Query/Request Types
// ============================================

export interface CreateQueryRequest {
  descrip: string;
  catagoryid: string;
}

export interface CreateQueryResponse {
  txn: boolean;
  msg: string;
  data?: any;
}

export interface Query {
  id: string;
  descrip?: string;
  categoryId?: string;
  queryno?: string;
  subcategoryId?: string;
  status: 'pending' | 'in-progress' | 'resolved' | 'closed';
  createdAt: string;
  updatedAt: string;
}

export interface UploadAttachmentRequest {
  queryid: string;
}

export interface UploadAttachmentResponse {
  txn: boolean;
  msg: string;
  data?: {
    attachmentId?: string;
  };
}

export interface FetchAttachmentSignRequest {
  atid: string;
  queryid: string;
}

export interface FetchAttachmentSignResponse {
  txn: boolean;
  msg: string;
  data?: {
    url?: string;
    signedUrl?: string;
  };
}

export interface FetchAllQueriesResponse {
  txn: boolean;
  msg: string;
  data: {
    totalRecords: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
    data: Query[];
  } | Query[];
}

export interface FetchTrackRequest {
  quid: string;
}

export interface TrackingRecord {
  frtid: string;
  tid: string;
  status: string;
}

export interface TeacherInfo {
  tchnam: string;
  tchid: string;
}

export interface FetchTrackResponse {
  txn: boolean;
  msg: string;
  data: {
    records: TrackingRecord[];
    teachers: TeacherInfo[];
    attachments: string[];
  };
}

// ============================================
// Category Types
// ============================================

export interface CategoryItem {
  id: number;
  title: string;
  description: string;
  responsetime: number;
  createdAt: string;
  updatedAt: string;
}

export interface FetchCategoriesResponse {
  txn: boolean;
  msg: string;
  data: CategoryItem[];
}

export interface SubcategoryItem {
  id: number;
  title: string;
  description: string;
  categoryId: number;
  createdAt: string;
  updatedAt: string;
}

export interface FetchSubcategoriesRequest {
  ctgid: number;
}

export interface FetchSubcategoriesResponse {
  txn: boolean;
  msg: string;
  data: SubcategoryItem[];
}

// ============================================
// User Profile Types
// ============================================

export interface UserProfile {
  sid: string;
  stdid: string;
  name: string;
  email: string;
  mobile: string;
  department: string;
  university: string;
  school: string;
}

export interface FetchProfileRequest {
  stdid: string;
}

export interface FetchProfileResponse {
  txn: boolean;
  msg: string;
  data: UserProfile;
}
