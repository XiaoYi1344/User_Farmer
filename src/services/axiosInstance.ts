// axiosInstance.ts
import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import Cookies from "js-cookie";
import { getAccessToken, clearTokens } from "../utils/auth";
import {
  LoginPayload,
  LoginResponse,
  Response,
  Product,
  RegisterPayload,
  Category,
  ChangePasswordPayload,
  ForgetPasswordPayload,
  ConfirmPasswordPayload,
  UpdateProfilePayload,
} from "@/constant/type-res-api";

// ========== AXIOS INSTANCE ==========
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BASE_URL || "http://192.168.1.66:3000",
});

// ========== UTILS ==========
const isProtectedRoute = (url: string, method: string): boolean => {
  const protectedPaths = [
    "/api/user",
    "/api/cart",
    "/api/orders",
    "/api/checkout",
    "/api/log-out",
    "/api/wishlist",
    "/api/profile",
    "/api/change-password",
  ];
  return (
    protectedPaths.some((path) => url.startsWith(path)) ||
    (url.startsWith("/api/product") && ["post", "put", "delete"].includes(method))
  );
};

// ========== INTERCEPTORS ==========
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const url = config.url || "";
    const method = config.method?.toLowerCase() || "";

    if (isProtectedRoute(url, method)) {
      const token = getAccessToken() || Cookies.get("access_token");
      if (token) {
        config.headers.set("Authorization", `Bearer ${token}`);
      } else {
        console.warn("⚠️ Token không tồn tại – yêu cầu có thể bị từ chối");
      }
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    const status = error.response?.status;

    if (status === 401) {
      clearTokens();
      Cookies.remove("access_token");
      window.location.href = "/login";
    } else if (status === 403) {
      console.error("❌ Truy cập bị từ chối");
    } else if (status === 500) {
      console.error("❌ Lỗi máy chủ");
    }

    return Promise.reject(error);
  }
);

// ========== HTTP SHORTCUTS ==========
export const get = async <T>(url: string): Promise<T> =>
  (await api.get<Response<T>>(url)).data.data;

export const post = async <T, P = void>(url: string, payload?: P): Promise<T> =>
  (await api.post<Response<T>>(url, payload)).data.data;

export const put = async <T, P = void>(url: string, payload?: P): Promise<T> =>
  (await api.put<Response<T>>(url, payload)).data.data;

// ========== AUTH ==========
export const postLogin = (payload: LoginPayload): Promise<LoginResponse> =>
  post<LoginResponse, LoginPayload>("/api/login", payload);

export const postRegister = (payload: RegisterPayload): Promise<Response<null>> =>
  api.post("/api/register", payload);

export const postLogout = () => {
  clearTokens();
  Cookies.remove("access_token");
  Cookies.remove("user_id");
  Cookies.remove("email");
  Cookies.remove("role");
};

// ========== PASSWORD ==========
export const postForgetPassword = (data: ForgetPasswordPayload) =>
  post<null, ForgetPasswordPayload>("/api/forget-password", data);

export const postConfirmPassword = (data: ConfirmPasswordPayload) =>
  post<null, ConfirmPasswordPayload>("/api/confirm-password", data);

export const postChangePassword = (data: ChangePasswordPayload) =>
  post<null, ChangePasswordPayload>("/api/change-password", data);

// ========== PROFILE ==========
export const getUserById = (id: string) =>
  get<{ id: number; name: string; address: string; email: string; phone: string }>(
    `/api/user/${id}`
  );

export const putUpdateProfile = (data: UpdateProfilePayload) =>
  put<null, UpdateProfilePayload>("/api/profile", data);

// ========== CATEGORY ==========
export const fetchCategories = (): Promise<Category[]> =>
  get<Category[]>("/api/category");

// ========== PRODUCT ==========
export const fetchProductsByCategoryId = async (categoryId: string): Promise<Product[]> => {
  interface RawProduct extends Omit<Product, "imageUrl"> {
    images?: { imageUrl: string }[];
  }

  const rawProducts = await get<RawProduct[]>(`/api/product/category/${categoryId}`);
  return rawProducts.map((p) => ({
    ...p,
    imageUrl: p.images?.map((img) => img.imageUrl) || ["/image/no-image.jpg"],
  }));
};

export const fetchAllProducts = async (): Promise<Product[]> => {
  const categories = await fetchCategories();
  const products = await Promise.all(
    categories.map((c) => fetchProductsByCategoryId(String(c.id)))
  );
  return products.flat();
};

export const fetchAllProductIds = async (): Promise<{ id: string }[]> => {
  const all = await fetchAllProducts();
  return all.map((p) => ({ id: String(p.id) }));
};

export const fetchProductById = async (id: string): Promise<Product> => {
  const res = await api.get<Response<Product & { images: { imageUrl: string }[] }>>(
    `/api/product/${id}`
  );

  const product = res.data.data;
  return {
    ...product,
    imageUrl: product.images?.map((img) => img.imageUrl) || ["/image/no-image.jpg"],
  };
};

// ========== WISHLIST ==========
export const fetchWishlistByUserId = (userId: string): Promise<Product[]> =>
  get<Product[]>(`/api/product/user/${userId}`);

// ========== EXPORT DEFAULT ==========
export default api;

// Kết hợp FlashSale với Product
// export const fetchFlashSales = async (): Promise<(FlashSale & { product: Product })[]> => {
//   const res = await api.get("/api/flash-sale");
//   const allSales: (FlashSale & { product: Product })[] = res.data.data || [];

//   const now = new Date();

//   // Lọc các flash sale đang hoạt động
//   const activeSales = allSales.filter((sale) =>
//     sale.isActive &&
//     new Date(sale.startTime) <= now &&
//     new Date(sale.endTime) >= now
//   );

//   return activeSales;
// };

// export const fetchProductsByCategoryId = async (
//   categoryId: string,
// ): Promise<{ data: Product[] }> => {
//   const res = await api.get(`/api/product/category/${categoryId}`);
//   return { data: res.data.data || [] };
// };

// export const fetchProductById = async (id: string): Promise<Product> => {
//   const res = await api.get(`/api/product/${id}`);
//   return res.data.data;
// };
