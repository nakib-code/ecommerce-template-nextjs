import OrderSuccessClient from "@/components/cart/OrderSuccessClient";
import { getCurrentUser } from "@/lib/auth";
import { isStaffRole } from "@/lib/roles";

interface SuccessPageProps {
  searchParams: Promise<{
    session_id?: string;
    order_id?: string;
  }>;
}

export default async function SuccessPage({ searchParams }: SuccessPageProps) {
  const [{ order_id: orderId }, user] = await Promise.all([
    searchParams,
    getCurrentUser(),
  ]);
  const isStaff = isStaffRole(user?.role);
  const ordersHref = isStaff ? "/admin/orders" : "/user/orders";

  return (
    <OrderSuccessClient
      orderId={orderId}
      isAuthenticated={Boolean(user)}
      isStaff={isStaff}
      ordersHref={ordersHref}
    />
  );
}
