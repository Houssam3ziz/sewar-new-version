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
