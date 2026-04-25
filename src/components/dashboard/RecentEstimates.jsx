import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { ArrowRight } from 'lucide-react';

const statusStyles = {
  draft: 'bg-muted text-muted-foreground',
  sent: 'bg-blue-100 text-blue-700',
  approved: 'bg-primary/10 text-primary',
  rejected: 'bg-destructive/10 text-destructive',
  completed: 'bg-emerald-100 text-emerald-800',
};

export default function RecentEstimates({ estimates }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <CardTitle className="text-base font-semibold">Recent Estimates</CardTitle>
        <Link to="/estimates" className="text-sm text-primary hover:underline flex items-center gap-1">
          View all <ArrowRight className="w-3 h-3" />
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border">
          {estimates.length === 0 && (
            <div className="p-6 text-center text-sm text-muted-foreground">
              No estimates yet. Create your first one!
            </div>
          )}
          {estimates.slice(0, 5).map((est) => (
            <Link
              key={est.id}
              to={`/estimates/${est.id}`}
              className="flex items-center justify-between px-6 py-3.5 hover:bg-muted/50 transition-colors"
            >
              <div className="min-w-0">
                <p className="font-medium text-sm truncate">{est.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {est.customer_name || 'No customer'} · {est.estimate_number || '—'}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <Badge variant="secondary" className={statusStyles[est.status] || statusStyles.draft}>
                  {est.status || 'draft'}
                </Badge>
                <span className="text-sm font-semibold tabular-nums">
                  ${(est.grand_total || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}