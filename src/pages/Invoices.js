import React from 'react';
import DocList from '../components/common/DocList';
export default function Invoices() {
  return <DocList title="Invoices" endpoint="invoices" type="invoice" />;
}
