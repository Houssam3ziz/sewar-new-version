export interface IControllerSet {
  quantity: number;
  canChangeQuantity: boolean;
  disabled: boolean;
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
}
