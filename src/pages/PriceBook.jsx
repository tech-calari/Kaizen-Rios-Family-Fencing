import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Search, Package, Trash2, Pencil } from 'lucide-react';
import { toast } from 'sonner';

const categories = ['wood', 'vinyl', 'chain_link', 'aluminum', 'ornamental_iron', 'composite', 'hardware', 'concrete', 'labor', 'other'];
const units = ['each', 'linear_ft', 'sq_ft', 'bag', 'box', 'roll', 'hour', 'day', 'panel', 'section'];

const categoryColors = {
  wood: 'bg-amber-100 text-amber-800',
  vinyl: 'bg-blue-100 text-blue-700',
  chain_link: 'bg-zinc-200 text-zinc-700',
  aluminum: 'bg-slate-200 text-slate-700',
  ornamental_iron: 'bg-purple-100 text-purple-700',
  composite: 'bg-green-100 text-green-700',
  hardware: 'bg-orange-100 text-orange-800',
  concrete: 'bg-stone-200 text-stone-700',
  labor: 'bg-primary/10 text-primary',
  other: 'bg-muted text-muted-foreground',
};

function MaterialForm({ material, onSave, onCancel }) {
  const [form, setForm] = useState(material || { name: '', category: 'wood', unit: 'each', unit_cost: '', description: '', sku: '', supplier: '' });
  const update = (f, v) => setForm({ ...form, [f]: v });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5 sm:col-span-2">
          <Label className="text-xs">Name *</Label>
          <Input value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="e.g. 6ft Cedar Picket" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Category</Label>
          <Select value={form.category} onValueChange={(v) => update('category', v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {categories.map(c => <SelectItem key={c} value={c} className="capitalize">{c.replace(/_/g, ' ')}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Unit</Label>
          <Select value={form.unit} onValueChange={(v) => update('unit', v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {units.map(u => <SelectItem key={u} value={u}>{u.replace(/_/g, ' ')}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Unit Cost ($) *</Label>
          <Input type="number" min="0" step="0.01" value={form.unit_cost} onChange={(e) => update('unit_cost', Number(e.target.value))} placeholder="0.00" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">SKU</Label>
          <Input value={form.sku || ''} onChange={(e) => update('sku', e.target.value)} placeholder="Part number" />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label className="text-xs">Supplier</Label>
          <Input value={form.supplier || ''} onChange={(e) => update('supplier', e.target.value)} placeholder="Supplier name" />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label className="text-xs">Description</Label>
          <Input value={form.description || ''} onChange={(e) => update('description', e.target.value)} placeholder="Optional description" />
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onSave(form)} disabled={!form.name || !form.unit_cost}>Save</Button>
      </div>
    </div>
  );
}

export default function PriceBook() {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const queryClient = useQueryClient();

  const { data: materials = [], isLoading } = useQuery({
    queryKey: ['materials'],
    queryFn: () => base44.entities.Material.list('name'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Material.create(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['materials'] }); setDialogOpen(false); toast.success('Material added!'); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Material.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['materials'] }); setDialogOpen(false); setEditing(null); toast.success('Material updated!'); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Material.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['materials'] }); toast.success('Material deleted'); },
  });

  const handleSave = (formData) => {
    if (editing) {
      updateMutation.mutate({ id: editing.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const filtered = materials.filter(m => {
    const matchSearch = !search || m.name?.toLowerCase().includes(search.toLowerCase()) || m.supplier?.toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === 'all' || m.category === catFilter;
    return matchSearch && matchCat;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Price Book</h1>
          <p className="text-sm text-muted-foreground mt-1">{materials.length} materials & services</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) setEditing(null); }}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="w-4 h-4" /> Add Material</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editing ? 'Edit Material' : 'New Material'}</DialogTitle>
            </DialogHeader>
            <MaterialForm material={editing} onSave={handleSave} onCancel={() => { setDialogOpen(false); setEditing(null); }} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search materials..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={catFilter} onValueChange={setCatFilter}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map(c => <SelectItem key={c} value={c} className="capitalize">{c.replace(/_/g, ' ')}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Material</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground hidden sm:table-cell">Category</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground hidden md:table-cell">Unit</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground">Unit Cost</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground hidden lg:table-cell">Supplier</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground w-20"></th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={6} className="py-12 text-center text-muted-foreground">Loading...</td></tr>}
              {!isLoading && filtered.length === 0 && (
                <tr><td colSpan={6} className="py-12 text-center">
                  <Package className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-muted-foreground">No materials found</p>
                </td></tr>
              )}
              {filtered.map(m => (
                <tr key={m.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="py-3 px-4">
                    <p className="font-medium">{m.name}</p>
                    {m.sku && <p className="text-xs text-muted-foreground">SKU: {m.sku}</p>}
                  </td>
                  <td className="py-3 px-4 hidden sm:table-cell">
                    <Badge variant="secondary" className={categoryColors[m.category] || categoryColors.other}>
                      {m.category?.replace(/_/g, ' ')}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 hidden md:table-cell text-muted-foreground capitalize">
                    {m.unit?.replace(/_/g, ' ')}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums">
                    ${m.unit_cost?.toFixed(2)}
                  </td>
                  <td className="py-3 px-4 hidden lg:table-cell text-muted-foreground">{m.supplier || '—'}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditing(m); setDialogOpen(true); }}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => deleteMutation.mutate(m.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}