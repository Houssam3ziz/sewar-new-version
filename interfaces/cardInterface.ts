export interface ICard {
  image: string;
  title: string;
  desc?: {
    weight?: number | string;
    quantity?: string;
    karat?: number | string;
  };
  price?: number | string;
  favIcon?: boolean;
  cartIcon?: boolean;
  lable?: string;
  topSeller?: boolean;
}
