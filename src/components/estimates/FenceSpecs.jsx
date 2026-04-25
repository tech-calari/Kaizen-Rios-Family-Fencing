import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function FenceSpecs({ data, onChange }) {
  const update = (field, value) => {
    onChange({ ...data, [field]: value === '' ? '' : Number(value) });
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground">Total Linear Ft</Label>
        <Input
          type="number"
          min="0"
          value={data.total_linear_feet || ''}
          onChange={(e) => update('total_linear_feet', e.target.value)}
          placeholder="0"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground">Fence Height (ft)</Label>
        <Input
          type="number"
          min="0"
          step="0.5"
          value={data.fence_height || ''}
          onChange={(e) => update('fence_height', e.target.value)}
          placeholder="6"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground">Gates</Label>
        <Input
          type="number"
          min="0"
          value={data.num_gates || ''}
          onChange={(e) => update('num_gates', e.target.value)}
          placeholder="0"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground">Corner Posts</Label>
        <Input
          type="number"
          min="0"
          value={data.num_corners || ''}
          onChange={(e) => update('num_corners', e.target.value)}
          placeholder="0"
        />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground">End Posts</Label>
        <Input
          type="number"
          min="0"
          value={data.num_end_posts || ''}
          onChange={(e) => update('num_end_posts', e.target.value)}
          placeholder="0"
        />
      </div>
    </div>
  );
}