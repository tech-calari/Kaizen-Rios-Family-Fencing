import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { ArrowLeft, Save, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import EstimateHeader from '@/components/estimates/EstimateHeader';
import FenceSpecs from '@/components/estimates/FenceSpecs';
import LineItems from '@/components/estimates/LineItems';
import CostSummary from '@/components/estimates/CostSummary';

export default function EstimateDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isNew = id === 'new';

  const [data, setData] = useState({
    title: '',
    estimate_number: '',
    status: 'draft',
    fence_type: '',
    total_linear_feet: '',
    fence_height: '',
    num_gates: '',
    num_corners: '',
    num_end_posts: '',
    line_items: [],
    tax_rate: 0,
    discount_percent: 0,
    margin_percent: 0,
    notes: '',
    customer_notes: '',
  });

  const { data: existingEstimate, isLoading } = useQuery({
    queryKey: ['estimate', id],
    queryFn: () => base44.entities.Estimate.filter({ id }),
    enabled: !isNew,
  });

  const { data: customers = [] } = useQuery({
    queryKey: ['customers'],
    queryFn: () => base44.entities.Customer.list(),
  });

  const { data: materials = [] } = useQuery({
    queryKey: ['materials'],
    queryFn: () => base44.entities.Material.list(),
  });

  useEffect(() => {
    if (existingEstimate && existingEstimate.length > 0) {
      setData(existingEstimate[0]);
    }
  }, [existingEstimate]);

  const saveMutation = useMutation({
    mutationFn: async (estimateData) => {
      if (isNew) {
        return base44.entities.Estimate.create(estimateData);
      } else {
        return base44.entities.Estimate.update(id, estimateData);
      }
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['estimates'] });
      queryClient.invalidateQueries({ queryKey: ['estimate', id] });
      toast.success(isNew ? 'Estimate created!' : 'Estimate saved!');
      if (isNew && result?.id) {
        navigate(`/estimates/${result.id}`, { replace: true });
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => base44.entities.Estimate.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['estimates'] });
      toast.success('Estimate deleted');
      navigate('/estimates');
    },
  });

  const handleSave = () => {
    if (!data.title) {
      toast.error('Please enter a project title');
      return;
    }
    saveMutation.mutate(data);
  };

  if (!isNew && isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Button variant="ghost" size="icon" className="shrink-0" onClick={() => navigate('/estimates')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="min-w-0">
            <h1 className="text-lg md:text-xl font-bold tracking-tight truncate">
              {isNew ? 'New Estimate' : data.title || 'Estimate'}
            </h1>
            {data.estimate_number && (
              <p className="text-xs text-muted-foreground">{data.estimate_number}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {!isNew && (
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-destructive h-9 w-9"
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
          <Button onClick={handleSave} disabled={saveMutation.isPending} className="gap-2 h-9">
            {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isNew ? 'Create' : 'Save'}
          </Button>
        </div>
      </div>

      {/* Project Details */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Project Details</CardTitle>
        </CardHeader>
        <CardContent>
          <EstimateHeader data={data} onChange={setData} customers={customers} />
        </CardContent>
      </Card>

      {/* Fence Specifications */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Fence Specifications</CardTitle>
        </CardHeader>
        <CardContent>
          <FenceSpecs data={data} onChange={setData} />
        </CardContent>
      </Card>

      {/* Line Items */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Line Items</CardTitle>
        </CardHeader>
        <CardContent>
          <LineItems
            items={data.line_items || []}
            onChange={(items) => setData({ ...data, line_items: items })}
            materials={materials}
          />
        </CardContent>
      </Card>

      {/* Cost Summary */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Cost Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <CostSummary data={data} onChange={setData} />
        </CardContent>
      </Card>
    </div>
  );
}