import AxiosConfig from "@/config/axios";

const axios = AxiosConfig();

export const getGoldPrice = async () => {
  const res = await axios.get("/gold-prices/live/");
  return res.data;
};
