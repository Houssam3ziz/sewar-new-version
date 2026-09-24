export interface IArabicPagination {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}
