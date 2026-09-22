export interface IselectionComp<T> {
  setSelection: React.Dispatch<React.SetStateAction<T>>;
  selection: T;
  selections: { label: string; value: T; icon?: string }[];
  className?: string;
}
