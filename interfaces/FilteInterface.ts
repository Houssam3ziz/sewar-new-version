export interface Ifilter {
  catgories: string[];
  karat: string;
  weight: number[];
  price: number[];
  specs: {
    instatntDelivery: boolean;
    discount: boolean;
    stones: boolean;
  };
}

export interface ICheckCategory {
  setFilter: React.Dispatch<React.SetStateAction<Ifilter>>;
  filter: Ifilter;
}

export interface ISorting {
  setSortBy: React.Dispatch<React.SetStateAction<string | null>>;
  sortBy: string | null;
}

export type specsTypes = "stones" | "instatntDelivery" | "discount";
