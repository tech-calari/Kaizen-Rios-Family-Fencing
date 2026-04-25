import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { FileText, Users, DollarSign, TrendingUp, Plus } from 'lucide-react';
import StatCard from '@/components/dashboard/StatCard';
import RecentEstimates from '@/components/dashboard/RecentEstimates';

export default function Dashboard() {
  const { data: estimates = [] } = useQuery({
    queryKey: ['estimates'],
    queryFn: () => base44.entities.Estimate.list('-created_date', 50),
  });

  const { data: customers = [] } = useQuery({
    queryKey: ['customers'],
    queryFn: () => base44.entities.Customer.list(),
  });

  const totalValue = estimates.reduce((sum, e) => sum + (e.grand_total || 0), 0);
  const approvedValue = estimates
    .filter(e => e.status === 'approved' || e.status === 'completed')
    .reduce((sum, e) => sum + (e.grand_total || 0), 0);
  const pendingCount = estimates.filter(e => e.status === 'sent' || e.status === 'draft').length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Overview of your fencing business</p>
        </div>
        <Link to="/estimates/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            New Estimate
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Estimates"
          value={estimates.length}
          subtitle={`${pendingCount} pending`}
          icon={FileText}
        />
        <StatCard
          title="Total Value"
          value={`$${totalValue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}
          subtitle="Across all estimates"
          icon={DollarSign}
        />
        <StatCard
          title="Approved Revenue"
          value={`$${approvedValue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}
          subtitle="Won deals"
          icon={TrendingUp}
        />
        <StatCard
          title="Customers"
          value={customers.length}
          subtitle="Total contacts"
          icon={Users}
        />
      </div>

      {/* Recent Estimates */}
      <RecentEstimates estimates={estimates} />
    </div>
  );
}