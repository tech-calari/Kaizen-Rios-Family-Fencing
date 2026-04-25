import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Package } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import ReceiptScanner from './ReceiptScanner';

const categories = ['materials', 'labor', 'hardware', 'concrete', 'other'];
const units = ['each', 'linear_ft', 'sq_ft', 'bag', 'box', 'roll', 'hour', 'day', 'panel', 'section'];

export default function LineItems({ items = [], onChange, materials = [] }) {
  const [showMaterialPicker, setShowMaterialPicker] = useState(false);
  const [materialSearch, setMaterialSearch] = useState('');

  const addBlankItem = () => {
    onChange([...items, { name: '', description: '', category: 'materials', quantity: 1, unit: 'each', unit_cost: 0, total: 0 }]);
  };

  const addFromPriceBook = (material) => {
    const newItem = {
      name: material.name,
      description: material.description || '',
      category: material.category || 'materials',
      quantity: 1,
      unit: material.unit || 'each',
      unit_cost: material.unit_cost || 0,
      total: material.unit_cost || 0,
    };
    onChange([...items, newItem]);
    setShowMaterialPicker(false);
    setMaterialSearch('');
  };

  const handleReceiptItems = (newItems) => {
    onChange([...items, ...newItems]);
  };

  const updateItem = (index, field, value) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    if (field === 'quantity' || field === 'unit_cost') {
      const qty = field === 'quantity' ? Number(value) : Number(updated[index].quantity);
      const cost = field === 'unit_cost' ? Number(value) : Number(updated[index].unit_cost);
      updated[index].total = Math.round(qty * cost * 100) / 100;
    }
    onChange(updated);
  };

  const removeItem = (index) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const filteredMaterials = materials.filter(m =>
    !materialSearch || m.name?.toLowerCase().includes(materialSearch.toLowerCase())
  );

  return (
    <div className="space-y-3">
      {/* Desktop header row */}
      <div className="hidden lg:grid grid-cols-12 gap-2 px-1 text-xs font-medium text-muted-foreground">
        <div className="col-span-3">Item</div>
        <div className="col-span-2">Category</div>
        <div className="col-span-1">Qty</div>
        <div className="col-span-2">Unit</div>
        <div className="col-span-1">$/Unit</div>
        <div className="col-span-2">Total</div>
        <div className="col-span-1"></div>
      </div>

      {/* Items */}
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="border border-border rounded-xl p-3 bg-card space-y-3 lg:space-y-0 lg:border-0 lg:rounded-none lg:p-0 lg:bg-transparent lg:grid lg:grid-cols-12 lg:gap-2 lg:items-center">
            
            {/* Mobile layout */}
            <div className="lg:hidden space-y-2">
              <div className="flex items-center gap-2">
                <Input
                  value={item.name || ''}
                  onChange={(e) => updateItem(idx, 'name', e.target.value)}
                  placeholder="Item name"
                  className="h-9 text-sm flex-1"
                />
                <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0 text-muted-foreground hover:text-destructive" onClick={() => removeItem(idx)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Select value={item.category || 'materials'} onValueChange={(v) => updateItem(idx, 'category', v)}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(c => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={item.unit || 'each'} onValueChange={(v) => updateItem(idx, 'unit', v)}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {units.map(u => <SelectItem key={u} value={u}>{u.replace(/_/g, ' ')}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-3 gap-2 items-center">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Qty</p>
                  <Input
                    type="number"
                    min="0"
                    value={item.quantity || ''}
                    onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                    className="h-9 text-sm"
                  />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Unit Cost</p>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.unit_cost || ''}
                    onChange={(e) => updateItem(idx, 'unit_cost', e.target.value)}
                    className="h-9 text-sm"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Total</p>
                  <p className="h-9 flex items-center text-sm font-semibold tabular-nums">${(item.total || 0).toFixed(2)}</p>
                </div>
              </div>
            </div>

            {/* Desktop layout */}
            <div className="hidden lg:contents">
              <div className="col-span-3">
                <Input
                  value={item.name || ''}
                  onChange={(e) => updateItem(idx, 'name', e.target.value)}
                  placeholder="Item name"
                  className="h-9 text-sm"
                />
              </div>
              <div className="col-span-2">
                <Select value={item.category || 'materials'} onValueChange={(v) => updateItem(idx, 'category', v)}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(c => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-1">
                <Input
                  type="number"
                  min="0"
                  value={item.quantity || ''}
                  onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                  className="h-9 text-sm"
                />
              </div>
              <div className="col-span-2">
                <Select value={item.unit || 'each'} onValueChange={(v) => updateItem(idx, 'unit', v)}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {units.map(u => <SelectItem key={u} value={u}>{u.replace(/_/g, ' ')}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-1">
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={item.unit_cost || ''}
                  onChange={(e) => updateItem(idx, 'unit_cost', e.target.value)}
                  className="h-9 text-sm"
                  placeholder="$0.00"
                />
              </div>
              <div className="col-span-2 flex items-center">
                <span className="text-sm font-semibold tabular-nums">${(item.total || 0).toFixed(2)}</span>
              </div>
              <div className="col-span-1 flex justify-end">
                <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-destructive" onClick={() => removeItem(idx)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {items.length === 0 && (
        <div className="text-center py-8 text-sm text-muted-foreground border-2 border-dashed border-border rounded-xl">
          No items yet. Add items manually, from the price book, or scan a receipt.
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-2 pt-2">
        <Button variant="outline" size="sm" onClick={addBlankItem} className="gap-1.5">
          <Plus className="w-3.5 h-3.5" /> Add Item
        </Button>

        <Dialog open={showMaterialPicker} onOpenChange={setShowMaterialPicker}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Package className="w-3.5 h-3.5" /> From Price Book
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add from Price Book</DialogTitle>
            </DialogHeader>
            <Input
              placeholder="Search materials..."
              value={materialSearch}
              onChange={(e) => setMaterialSearch(e.target.value)}
              className="mb-3"
            />
            <div className="max-h-64 overflow-y-auto space-y-1">
              {filteredMaterials.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No materials found.</p>
              )}
              {filteredMaterials.map(m => (
                <button
                  key={m.id}
                  onClick={() => addFromPriceBook(m)}
                  className="w-full text-left flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium">{m.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{m.category?.replace(/_/g, ' ')} · {m.unit?.replace(/_/g, ' ')}</p>
                  </div>
                  <span className="text-sm font-semibold">${m.unit_cost?.toFixed(2)}</span>
                </button>
              ))}
            </div>
          </DialogContent>
        </Dialog>

        <ReceiptScanner onItemsExtracted={handleReceiptItems} />
      </div>
    </div>
  );
}