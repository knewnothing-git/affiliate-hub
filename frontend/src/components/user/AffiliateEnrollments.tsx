import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useGetActiveAffiliateEnrollments, useRecheckAffiliateEnrollment } from '../../hooks/useQueries';
import { Network, RefreshCw, CheckCircle2, Clock, XCircle, Activity } from 'lucide-react';
import { EnrollmentStatus } from '../../backend';
import { toast } from 'sonner';

export default function AffiliateEnrollments() {
  const { data: enrollments, isLoading } = useGetActiveAffiliateEnrollments();
  const recheckMutation = useRecheckAffiliateEnrollment();

  const handleRecheck = async () => {
    try {
      await recheckMutation.mutateAsync();
      toast.success('Enrollment status refreshed successfully!');
    } catch (error) {
      console.error('Recheck error:', error);
      toast.error('Failed to refresh enrollment status. Please try again.');
    }
  };

  const getStatusIcon = (status: EnrollmentStatus) => {
    switch (status) {
      case EnrollmentStatus.completed:
        return <CheckCircle2 className="w-4 h-4 text-primary" />;
      case EnrollmentStatus.pending:
        return <Clock className="w-4 h-4 text-yellow-400" />;
      case EnrollmentStatus.failed:
        return <XCircle className="w-4 h-4 text-destructive" />;
      default:
        return <Activity className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: EnrollmentStatus) => {
    switch (status) {
      case EnrollmentStatus.completed:
        return 'text-primary border-primary/30 bg-primary/10';
      case EnrollmentStatus.pending:
        return 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10';
      case EnrollmentStatus.failed:
        return 'text-destructive border-destructive/30 bg-destructive/10';
      default:
        return 'text-muted-foreground border-muted/30 bg-muted/10';
    }
  };

  const getStatusLabel = (status: EnrollmentStatus) => {
    switch (status) {
      case EnrollmentStatus.completed:
        return 'COMPLETED';
      case EnrollmentStatus.pending:
        return 'PENDING';
      case EnrollmentStatus.failed:
        return 'FAILED';
      default:
        return 'UNKNOWN';
    }
  };

  if (isLoading) {
    return (
      <Card className="cyber-border cyber-cut-corner bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="font-display text-foreground flex items-center gap-3">
            <div className="w-10 h-10 cyber-cut-corner-sm bg-secondary/20 flex items-center justify-center">
              <Network className="w-5 h-5 text-secondary" />
            </div>
            AFFILIATE ENROLLMENTS
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="w-12 h-12 cyber-cut-corner-sm bg-primary/20 flex items-center justify-center cyber-glow">
              <Activity className="w-6 h-6 text-primary cyber-pulse animate-spin" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!enrollments || enrollments.length === 0) {
    return null;
  }

  return (
    <Card className="cyber-border cyber-cut-corner bg-card/50 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="font-display text-foreground flex items-center gap-3">
            <div className="w-10 h-10 cyber-cut-corner-sm bg-secondary/20 flex items-center justify-center cyber-glow">
              <Network className="w-5 h-5 text-secondary" />
            </div>
            AFFILIATE ENROLLMENTS
          </CardTitle>
          <Button
            onClick={handleRecheck}
            disabled={recheckMutation.isPending}
            variant="outline"
            size="sm"
            className="cyber-border cyber-cut-corner-sm font-display"
          >
            {recheckMutation.isPending ? (
              <>
                <Activity className="w-4 h-4 mr-2 animate-spin" />
                CHECKING...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                RECHECK
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {enrollments.map((enrollment, index) => (
          <div
            key={`${enrollment.networkName}-${index}`}
            className="cyber-border cyber-cut-corner-sm bg-background/50 p-4 hover:bg-background/70 transition-colors"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1">
                <div className="w-8 h-8 cyber-cut-corner-sm bg-secondary/20 flex items-center justify-center">
                  {getStatusIcon(enrollment.status)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display text-sm text-foreground truncate">
                    {enrollment.networkName}
                  </p>
                  <p className="text-xs text-muted-foreground font-body">
                    ID: {enrollment.affiliateId}
                  </p>
                </div>
              </div>
              <Badge
                variant="outline"
                className={`cyber-cut-corner-sm font-display text-xs ${getStatusColor(enrollment.status)}`}
              >
                {getStatusLabel(enrollment.status)}
              </Badge>
            </div>
          </div>
        ))}
        <div className="cyber-border cyber-cut-corner-sm bg-accent/10 border-accent/30 p-3 mt-4">
          <p className="text-xs text-muted-foreground font-body leading-relaxed">
            <span className="text-accent">◆</span> Your affiliate network enrollments are active. Earnings will be tracked automatically.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
