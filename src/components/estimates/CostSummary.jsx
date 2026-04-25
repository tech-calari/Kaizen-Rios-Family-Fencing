import React, { useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';

export default function CostSummary({ data, onChange }) {
  const items = data.line_items || [];
  const materialsTotal = items
    .filter(i => i.category !== 'labor')
    .reduce((sum, i) => sum + (i.total || 0), 0);
  const laborTotal = items
    .filter(i => i.category === 'labor')
    .reduce((sum, i) => sum + (i.total || 0), 0);
  const subtotal = materialsTotal + laborTotal;

  const taxRate = data.tax_rate || 0;
  const taxAmount = Math.round(subtotal * (taxRate / 100) * 100) / 100;
  
  const discountPercent = data.discount_percent || 0;
  const discountAmount = Math.round(subtotal * (discountPercent / 100) * 100) / 100;
  
  const marginPercent = data.margin_percent || 0;
  const marginAmount = Math.round(subtotal * (marginPercent / 100) * 100) / 100;

  const grandTotal = subtotal + taxAmount - discountAmount + marginAmount;

  // Sync calculated values up
  useEffect(() => {
    if (
      data.materials_total !== materialsTotal ||
      data.labor_total !== laborTotal ||
      data.subtotal !== subtotal ||
      data.tax_amount !== taxAmount ||
      data.discount_amount !== discountAmount ||
      data.grand_total !== grandTotal
    ) {
      onChange({
        ...data,
        materials_total: materialsTotal,
        labor_total: laborTotal,
        subtotal,
        tax_amount: taxAmount,
        discount_amount: discountAmount,
        grand_total: grandTotal,
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [materialsTotal, laborTotal, subtotal, taxAmount, discountAmount, grandTotal]);

  return (
    <div className="space-y-6">
      {/* Totals */}
      <div className="bg-muted/40 rounded-xl p-5 space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Materials</span>
          <span className="font-medium tabular-nums">${materialsTotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Labor</span>
          <span className="font-medium tabular-nums">${laborTotal.toFixed(2)}</span>
        </div>
        <Separator />
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-semibold tabular-nums">${subtotal.toFixed(2)}</span>
        </div>

        {/* Tax, Discount, Margin inputs */}
        <div className="grid grid-cols-3 gap-3 pt-2">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Tax %</Label>
            <Input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={data.tax_rate || ''}
              onChange={(e) => onChange({ ...data, tax_rate: Number(e.target.value) })}
              className="h-8 text-sm"
              placeholder="0"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Discount %</Label>
            <Input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={data.discount_percent || ''}
              onChange={(e) => onChange({ ...data, discount_percent: Number(e.target.value) })}
              className="h-8 text-sm"
              placeholder="0"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Margin %</Label>
            <Input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={data.margin_percent || ''}
              onChange={(e) => onChange({ ...data, margin_percent: Number(e.target.value) })}
              className="h-8 text-sm"
              placeholder="0"
            />
          </div>
        </div>

        {taxAmount > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Tax ({taxRate}%)</span>
            <span className="tabular-nums">+ ${taxAmount.toFixed(2)}</span>
          </div>
        )}
        {discountAmount > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Discount ({discountPercent}%)</span>
            <span className="tabular-nums text-destructive">- ${discountAmount.toFixed(2)}</span>
          </div>
        )}
        {marginAmount > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Margin ({marginPercent}%)</span>
            <span className="tabular-nums">+ ${marginAmount.toFixed(2)}</span>
          </div>
        )}

        <Separator />
        <div className="flex justify-between text-lg">
          <span className="font-bold">Grand Total</span>
          <span className="font-bold text-primary tabular-nums">${grandTotal.toFixed(2)}</span>
        </div>
      </div>

      {/* Notes */}
      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Internal Notes</Label>
          <Textarea
            value={data.notes || ''}
            onChange={(e) => onChange({ ...data, notes: e.target.value })}
            placeholder="Notes for your team..."
            rows={2}
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Customer Notes</Label>
          <Textarea
            value={data.customer_notes || ''}
            onChange={(e) => onChange({ ...data, customer_notes: e.target.value })}
            placeholder="Notes visible to the customer..."
            rows={2}
          />
        </div>
      </div>
    </div>
  );
}