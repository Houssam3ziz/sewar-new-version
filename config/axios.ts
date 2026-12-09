import axios, {
  // AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { API_BASE_URL } from "@/constants/api";
// import { deleteCookie, getCookie } from "cookies-next";

const AxiosConfig = (baseURL?: string) => {
  // const lang = getCookie("NEXT_LOCALE");

  const AxiosInstance = axios.create({
    baseURL: baseURL ?? API_BASE_URL,
    headers: {
      "Content-Type": "application/json",
      // "Accept-Language": lang ? lang : "ar",
    },
  });

  AxiosInstance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      // const lang = getCookie("NEXT_LOCALE");
      // const token = getCookie("token");
      // if (token) {
      //   config.headers = {
      //     ...config.headers,
      //     Authorization: `Bearer ${token}`,
      //   };
      // }
      // config.headers.set("Authorization", `Bearer ${token}`);
      return config;
    },
    (error) => {
      return Promise.reject(error);
    },
  );

  AxiosInstance.interceptors.response.use(
    (response: AxiosResponse) => {
      return Promise.resolve(response);
    },
    (error) => {
      if (error?.response?.status === 401) {
        // deleteCookie("user");
        // deleteCookie("token");
        // if (window.location.pathname !== "/") {
        //   window.location.href = "/";
        // }
      }
      return Promise.reject(error);
    },
  );

  return AxiosInstance;
};

export default AxiosConfig;
