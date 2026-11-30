export interface Pagination {
    page: number;
    per_page: number;
    max_page: number;
    total: number;
}

export interface Paginated<T> {
    data: T[];
    pagination: Pagination;
}
