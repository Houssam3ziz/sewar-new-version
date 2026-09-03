export interface ICard {
  image: string;
  title: string;
  desc: {
    price?: number;
    weight?: number;
    text?: string;
  };
  karat: number;
  favIcon?: boolean;
  cartIcon?: boolean;
}
