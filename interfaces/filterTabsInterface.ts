export interface ITabsComp<T> {
  state: T;
  setState: React.Dispatch<React.SetStateAction<T>>;
  options: { label: string; value: string }[];
  parentStyling?: string;
  generalStyling?: string;
  activeStyling?: string;
  idleStyling?: string;
}
