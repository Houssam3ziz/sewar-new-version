export interface ICard {
  image: string;
  title: string;
  link: string;
  desc?: {
    weight?: number | string;
    quantity?: string;
    karat?: number | string;
  };
  price?: number | string;
  favIcon?: boolean;
  cartIcon?: boolean;
  cartIconTypeTwo?: boolean;
  lable?: string;
  topSeller?: boolean;
  classification?: boolean;
  count?: string;
  newArrival?: boolean;
}
