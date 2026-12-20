import AxiosConfig from "@/config/axios";

const axios = AxiosConfig();

export const getCategories = async () => {
  const res = await axios.get("categories/");
  return res.data;
};
