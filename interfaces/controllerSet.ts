export interface IControllerSet {
  count: number;
  setCount: React.Dispatch<React.SetStateAction<number>>;
  handleRemove: () => void;
}
