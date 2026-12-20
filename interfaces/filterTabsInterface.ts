export interface ITabsComp {
  state: string | undefined;
  setState: React.Dispatch<React.SetStateAction<string | undefined>>;
  options: { label: string; value: string | undefined }[];
  parentStyling?: string;
  generalStyling?: string;
  activeStyling?: string;
  idleStyling?: string;
  setPage?: React.Dispatch<React.SetStateAction<number>>;
}
