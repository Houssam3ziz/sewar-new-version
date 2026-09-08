export interface ITabsComp<T> {
  state: T;
  setState: React.Dispatch<React.SetStateAction<T>>;
  options: string[];
}
