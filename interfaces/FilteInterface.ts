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

export interface IFilterElement<T> {
  setFilter: React.Dispatch<React.SetStateAction<T>>;
  filter: T;
}
export interface IFilterComp<T> {
  label: string;
  setFilter: React.Dispatch<React.SetStateAction<T>>;
  filter: T;
  max: number;
  step: number;
  name?: string;
}

export interface ISorting {
  setSortBy: React.Dispatch<React.SetStateAction<string | null>>;
  sortBy: string | null;
}

export type specsTypes = "stones" | "instatntDelivery" | "discount";
