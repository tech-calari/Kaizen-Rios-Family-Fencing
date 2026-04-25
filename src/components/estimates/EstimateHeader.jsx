import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const fenceTypes = [
  { value: 'wood', label: 'Wood' },
  { value: 'vinyl', label: 'Vinyl' },
  { value: 'chain_link', label: 'Chain Link' },
  { value: 'aluminum', label: 'Aluminum' },
  { value: 'ornamental_iron', label: 'Ornamental Iron' },
  { value: 'composite', label: 'Composite' },
  { value: 'other', label: 'Other' },
];

export default function EstimateHeader({ data, onChange, customers }) {
  const update = (field, value) => onChange({ ...data, [field]: value });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground">Project Title *</Label>
        <Input
          value={data.title || ''}
          onChange={(e) => update('title', e.target.value)}
          placeholder="e.g. Smith Backyard Fence"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground">Estimate #</Label>
        <Input
          value={data.estimate_number || ''}
          onChange={(e) => update('estimate_number', e.target.value)}
          placeholder="EST-001"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground">Customer</Label>
        <Select
          value={data.customer_id || ''}
          onValueChange={(val) => {
            const cust = customers.find(c => c.id === val);
            onChange({
              ...data,
              customer_id: val,
              customer_name: cust?.name || '',
              service_address: cust ? `${cust.address || ''} ${cust.city || ''} ${cust.state || ''} ${cust.zip || ''}`.trim() : data.service_address
            });
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select customer" />
          </SelectTrigger>
          <SelectContent>
            {customers.map(c => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground">Service Address</Label>
        <Input
          value={data.service_address || ''}
          onChange={(e) => update('service_address', e.target.value)}
          placeholder="Job site address"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground">Fence Type</Label>
        <Select value={data.fence_type || ''} onValueChange={(val) => update('fence_type', val)}>
          <SelectTrigger>
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            {fenceTypes.map(ft => (
              <SelectItem key={ft.value} value={ft.value}>{ft.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground">Status</Label>
        <Select value={data.status || 'draft'} onValueChange={(val) => update('status', val)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="sent">Sent</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}