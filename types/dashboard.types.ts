export type RecentOrder = {
  _id: string;
  totalPrice: number;
  status: string;
  isPaid: boolean;
  createdAt: string;

  user?: {
    _id: string;
    name: string;
    email: string;
  };
};

export interface LowStockProduct {
  _id: string;
  title: string;
  price: number;
  stock: number;
  images: {
    url: string;
  }[];
}


export type MonthlySale = {
  month: string;
  revenue: number;
};

export type OrderStatusCounts = {
  Pending: number;
  Processing: number;
  Delivered: number;
  Cancelled: number;
};

export type DashboardData = {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  todayOrders?: number;
  todayRevenue?: number;
  abandonedCount?: number;
  orderStatusCounts?: OrderStatusCounts;

  recentOrders: RecentOrder[];
  lowStockProducts: LowStockProduct[];

  monthlySales: MonthlySale[];
};