export interface Iproducts {
  categories__slug?: string;
  karat?: string;
  price__gte?: string | number;
  price__lte?: string | number;
  weight__gte?: string | number;
  weight__lte?: string | number;
  search?: string;
  page?: number;
  page_size?: number;
}
