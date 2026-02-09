
export enum Category {
  ALL = 'Todos',
  SAVORY = 'Salgados',
  SWEET = 'Doces'
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  image: string;
  unit: string;
}

export interface CartItem extends Product {
  quantity: number;
}