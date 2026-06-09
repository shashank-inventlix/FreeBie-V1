export const ENDPOINTS = {
  AUTH: {
    SIGNUP: '/auth/signup',
    LOGIN: '/auth/login',
    VERIFY_EMAIL: '/auth/verify-email',
    RESEND_OTP: '/auth/resend-otp',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    LOGOUT_ALL: '/auth/logout-all',
    FORGOT_PASSWORD: '/auth/forgot-password',
    VERIFY_FORGOT_PASSWORD_OTP: '/auth/verify-forgot-password-otp',
    RESET_PASSWORD: '/auth/reset-password',
    GOOGLE: '/auth/google',
    FACEBOOK: '/auth/facebook',
    CONFIG: '/auth/config',
  },
  USER: {
    ME: '/users/me',
    PROFILE: '/users/profile',
    PROFILE_IMAGE: '/users/profile-image',
    CHANGE_PASSWORD: '/users/change-password',
    DELETE_ACCOUNT: '/users/account',
  },
  PRODUCTS: {
    LIST: '/products',
    TRENDING: '/products/trending',
    SEARCH: '/products/search',
    BY_SLUG: (slug: string) => `/products/${slug}`,
    CATEGORIES: '/products/categories',
    DETAIL: (id: string) => `/products/${id}`,
  },
  WISHLIST: {
    LIST: '/wishlist',
    TOGGLE: '/wishlist/toggle',
    REMOVE: (productId: string) => `/wishlist/${productId}`,
    CLEAR: '/wishlist',
  },
  AI: {
    TRY_ON: '/ai/try-on',
    HISTORY: '/ai/history',
  },
  CHAT: {
    START_SESSION: '/chat/session/start',
    MESSAGE: '/chat/message',
    MESSAGE_STREAM: '/chat/message/stream',
    MESSAGE_FEEDBACK: (messageId: string) => `/chat/message/${messageId}/feedback`,
    CONVERSATIONS: (limit: number = 10, offset: number = 0, search?: string) => `/chat/conversations?limit=${limit}&offset=${offset}${search ? `&search=${encodeURIComponent(search)}` : ''}`,
    CONVERSATION: (id: string) => `/chat/conversation/${id}`,
    DELETE_CONVERSATION: (id: string) => `/chat/conversation/${id}`,
  }
} as const;

export default ENDPOINTS;
