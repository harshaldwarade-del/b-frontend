import React from 'react';
import DocList from '../components/common/DocList';
export default function PurchaseOrders() {
  return <DocList title="Purchase Orders" endpoint="purchase-orders" type="purchase_order" />;
}
