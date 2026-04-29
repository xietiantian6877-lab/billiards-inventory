export interface Brand {
  id: string;
  name: string;
  order: number;
}

export interface Cue {
  id: string;
  brandId: string;
  name: string;
  model: string;
  style: string;
  imageUrl: string;
  tipDiameter?: string;
  standardTip?: string;
  discount?: number;
  stock: number;
  price: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  cueId: string;
  name: string;
  model: string;
  quantity: number;
  price: number;
  discount?: number;
  brandId?: string;
  brandName?: string;
  imageUrl?: string;
  note?: string;
}

export interface Order {
  id: string;
  buyer: string;
  items: OrderItem[];
  totalAmount: number;
  totalQuantity: number;
  totalDiscount?: number;
  createdAt: string;
  status: 'pending' | 'completed';
}
