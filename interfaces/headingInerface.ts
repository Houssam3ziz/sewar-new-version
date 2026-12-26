export interface Iheading {
  title: string;
  dsec: string;
  btn?: {
    btntxt: string;
    link: string;
    /** Shown but not clickable (feature not built yet). */
    disabled?: boolean;
  };
}
