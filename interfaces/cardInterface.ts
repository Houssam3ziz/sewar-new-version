export interface ICard {
  id: number;
  description: string;
  discount_percentage: string;
  discount_price: string;
  is_best_seller: boolean;
  is_featured: boolean;
  image: string;
  is_limited_stock: boolean;
  is_on_offer: string;
  karat: number;
  name: string;
  weight?: number;
  price?: string;
  stock_quantity?: number;
  link: string;
  favIcon?: boolean;
  cartIcon?: boolean;
  cartIconTypeTwo?: boolean;
  classification?: boolean;
  onToggleFav?: (id: number | string) => void;
  onAddToCart?: (id: number | string) => void;
}
