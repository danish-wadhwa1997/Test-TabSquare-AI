import { OrderTracking } from '@/components/order/OrderTracking';

export default function OrderPage({ params }: { params: { id: string } }) {
  return (
    <div className="container">
      <OrderTracking orderId={params.id} />
    </div>
  );
}
