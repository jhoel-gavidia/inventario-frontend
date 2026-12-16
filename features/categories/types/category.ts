export interface Category {
  id: number;
  nombre: string;
  estado: boolean;
}

export interface CategoryRequest {
  nombre: string;
}