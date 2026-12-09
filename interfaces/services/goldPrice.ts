export interface IGoldPrice {
  name: string;
  price_egp: number;
  karat: number;
}

export interface ILiveGoldPricesResponse {
  data: {
    gold: IGoldPrice[];
  };
}
