export interface IproductsFilter {
  karat: string;
  setKarat: React.Dispatch<React.SetStateAction<string>>;
  weight: number[];
  setWeight: React.Dispatch<React.SetStateAction<number[]>>;
  price: number[];
  setPrice: React.Dispatch<React.SetStateAction<number[]>>;
}
