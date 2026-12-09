import AxiosConfig from "@/config/axios";
import { Iproducts } from "@/interfaces/services/products";

const axios = AxiosConfig();

export const getProducts = async (params: Iproducts) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([_, value]) => value !== undefined && value !== "" && value !== null,
    ),
  );
  const res = await axios.get(`/products/`, {
    params: cleanParams,
  });
  return res.data;
};
