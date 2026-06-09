export const AUTH_ROUTES = {
  GET_STARTED: "GetStarted",
  LOGIN: "Login",
  SIGNUP: "Signup",
  VERIFY_EMAIL: "VerifyEmail",
  FORGOT_PASSWORD: "ForgotPassword",
  VERIFY_RESET_OTP: "VerifyResetOtp",
  RESET_PASSWORD: "ResetPassword",
} as const;

export const MAIN_TABS = {
  HOME: "HomeTab",
  SEARCH: "SearchTab",
  CART: "CartTab",
  WISHLIST: "WishlistTab",
  PROFILE: "ProfileTab",
} as const;

export const HOME_ROUTES = {
  HOME: "Home",
  PRODUCT_DETAIL: "ProductDetail",
  CATEGORY_PRODUCTS: "CategoryProducts",
} as const;

export const PROFILE_ROUTES = {
  PROFILE: "Profile",
  EDIT_PROFILE: "EditProfile",
  CHANGE_PASSWORD: "ChangePassword",
  ORDER_HISTORY: "OrderHistory",
  ORDER_DETAIL: "OrderDetail",
  ADDRESSES: "Addresses",
  SETTINGS: "Settings",
} as const;

export const ROOT_ROUTES = {
  AUTH: "Auth",
  MAIN: "Main",
} as const;
