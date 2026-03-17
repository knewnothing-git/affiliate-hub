import { useGetWithdrawalRequests, useUpdateWithdrawalStatus } from '../../hooks/useQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, DollarSign, Clock, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { WithdrawalStatus, Variant_pending_completed_approved_rejected } from '../../backend';
import { useState } from 'react';
import { toast } from 'sonner';
import { formatFromMinorUnits } from '../../utils/money';

export default function PendingWithdrawalRequests() {
  const { identity } = useInternetIdentity();
  const { data: withdrawalRequests, isLoading } = useGetWithdrawalRequests();
  const updateStatusMutation = useUpdateWithdrawalStatus();
  const [openItems, setOpenItems] = useState<Set<number>>(new Set());

  const toggleItem = (id: number) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(id)) {
      newOpenItems.delete(id);
    } else {
      newOpenItems.add(id);
    }
    setOpenItems(newOpenItems);
  };

  const handleStatusUpdate = async (requestId: bigint, newStatus: Variant_pending_completed_approved_rejected) => {
    try {
      await updateStatusMutation.mutateAsync({
        requestId,
        status: newStatus,
      });
      toast.success(`Withdrawal request ${newStatus} successfully`, {
        className: 'cyber-border bg-card/95 backdrop-blur-sm border-primary/30',
      });
    } catch (error) {
      console.error('Status update error:', error);
      toast.error('Failed to update withdrawal status', {
        className: 'cyber-border bg-card/95 backdrop-blur-sm border-destructive/30',
      });
    }
  };

  const getStatusColor = (status: WithdrawalStatus) => {
    switch (status) {
      case WithdrawalStatus.pending:
      case WithdrawalStatus.confirmed:
        return 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10';
      case WithdrawalStatus.approved:
        return 'text-green-400 border-green-400/30 bg-green-400/10';
      case WithdrawalStatus.completed:
        return 'text-cyan-400 border-cyan-400/30 bg-cyan-400/10';
      case WithdrawalStatus.rejected:
        return 'text-red-400 border-red-400/30 bg-red-400/10';
      default:
        return 'text-muted-foreground border-muted/30 bg-muted/10';
    }
  };

  const getCardGlowColor = (status: WithdrawalStatus) => {
    switch (status) {
      case WithdrawalStatus.pending:
      case WithdrawalStatus.confirmed:
        return 'hover:shadow-[0_0_20px_rgba(255,199,0,0.3)]';
      case WithdrawalStatus.approved:
        return 'hover:shadow-[0_0_20px_rgba(34,197,94,0.3)]';
      case WithdrawalStatus.completed:
        return 'hover:shadow-[0_0_20px_rgba(0,255,255,0.3)]';
      case WithdrawalStatus.rejected:
        return 'hover:shadow-[0_0_20px_rgba(239,68,68,0.3)]';
      default:
        return 'hover:shadow-[0_0_20px_rgba(0,255,255,0.3)]';
    }
  };

  const getStatusIcon = (status: WithdrawalStatus) => {
    switch (status) {
      case WithdrawalStatus.pending:
      case WithdrawalStatus.confirmed:
        return <Clock className="w-4 h-4" />;
      case WithdrawalStatus.approved:
        return <CheckCircle2 className="w-4 h-4" />;
      case WithdrawalStatus.completed:
        return <CheckCircle2 className="w-4 h-4" />;
      case WithdrawalStatus.rejected:
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusLabel = (status: WithdrawalStatus) => {
    switch (status) {
      case WithdrawalStatus.pending:
        return 'PENDING';
      case WithdrawalStatus.confirmed:
        return 'CONFIRMED';
      case WithdrawalStatus.approved:
        return 'APPROVED';
      case WithdrawalStatus.completed:
        return 'COMPLETED';
      case WithdrawalStatus.rejected:
        return 'REJECTED';
      default:
        return 'UNKNOWN';
    }
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000); // Convert nanoseconds to milliseconds
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const canApprove = (status: WithdrawalStatus) => {
    return status === WithdrawalStatus.pending || status === WithdrawalStatus.confirmed;
  };

  const canComplete = (status: WithdrawalStatus) => {
    return status === WithdrawalStatus.approved;
  };

  if (!identity) {
    return null;
  }

  return (
    <Card className="cyber-border cyber-cut-corner bg-card/50 backdrop-blur-sm border-primary/30">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 cyber-cut-corner-sm bg-primary/20 flex items-center justify-center cyber-glow">
            <DollarSign className="w-5 h-5 text-primary" />
          </div>
          <CardTitle className="font-display text-foreground">WITHDRAWAL REQUESTS</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : !withdrawalRequests || withdrawalRequests.length === 0 ? (
          <div className="text-center py-8 space-y-3">
            <div className="w-16 h-16 cyber-cut-corner-sm bg-muted/20 flex items-center justify-center mx-auto">
              <DollarSign className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground font-body">
              No withdrawal requests found
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {withdrawalRequests.map((request) => (
              <Collapsible
                key={Number(request.id)}
                open={openItems.has(Number(request.id))}
                onOpenChange={() => toggleItem(Number(request.id))}
              >
                <div
                  className={`cyber-border cyber-cut-corner-sm bg-card/30 hover:bg-card/50 transition-all duration-300 ${getCardGlowColor(
                    request.status
                  )} group`}
                >
                  <CollapsibleTrigger className="w-full p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 flex-1">
                        <div className="w-8 h-8 cyber-cut-corner-sm bg-primary/20 flex items-center justify-center group-hover:cyber-glow transition-all">
                          <DollarSign className="w-4 h-4 text-primary" />
                        </div>
                        <div className="text-left">
                          <p className="font-display text-foreground text-sm">
                            {formatFromMinorUnits(request.amount)} {request.currency}
                          </p>
                          <p className="text-xs text-muted-foreground font-body">
                            {formatDate(request.timestamp)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="outline"
                          className={`cyber-cut-corner-sm font-display text-xs flex items-center gap-1 ${getStatusColor(
                            request.status
                          )}`}
                        >
                          {getStatusIcon(request.status)}
                          {getStatusLabel(request.status)}
                        </Badge>
                        <ChevronDown
                          className={`w-4 h-4 text-muted-foreground transition-transform duration-300 ${
                            openItems.has(Number(request.id)) ? 'rotate-180' : ''
                          }`}
                        />
                      </div>
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="px-4 pb-4 pt-2 space-y-3 border-t border-primary/20">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="cyber-border cyber-cut-corner-sm bg-card/20 p-3">
                          <p className="text-xs font-display text-muted-foreground mb-1">
                            REQUEST ID
                          </p>
                          <p className="text-sm font-body text-foreground">
                            #{Number(request.id)}
                          </p>
                        </div>
                        <div className="cyber-border cyber-cut-corner-sm bg-card/20 p-3">
                          <p className="text-xs font-display text-muted-foreground mb-1">
                            CURRENCY
                          </p>
                          <p className="text-sm font-body text-foreground">
                            {request.currency}
                          </p>
                        </div>
                      </div>
                      <div className="cyber-border cyber-cut-corner-sm bg-card/20 p-3">
                        <p className="text-xs font-display text-muted-foreground mb-1">
                          AMOUNT
                        </p>
                        <p className="text-lg font-display text-primary">
                          {formatFromMinorUnits(request.amount)} {request.currency}
                        </p>
                      </div>
                      {request.confirmedAmount && (
                        <div className="cyber-border cyber-cut-corner-sm bg-card/20 p-3">
                          <p className="text-xs font-display text-muted-foreground mb-1">
                            NET AMOUNT (AFTER FEES)
                          </p>
                          <p className="text-lg font-display text-accent">
                            {formatFromMinorUnits(request.confirmedAmount)} {request.currency}
                          </p>
                        </div>
                      )}
                      <div className="cyber-border cyber-cut-corner-sm bg-card/20 p-3">
                        <p className="text-xs font-display text-muted-foreground mb-1">
                          SUBMITTED
                        </p>
                        <p className="text-sm font-body text-foreground">
                          {formatDate(request.timestamp)}
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-2">
                        {canApprove(request.status) && (
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStatusUpdate(request.id, Variant_pending_completed_approved_rejected.approved);
                            }}
                            disabled={updateStatusMutation.isPending}
                            className="cyber-border cyber-cut-corner-sm bg-green-500/20 hover:bg-green-500/30 text-green-400 border-green-400/30 hover:shadow-[0_0_15px_rgba(34,197,94,0.4)] transition-all duration-300 font-display text-xs flex items-center gap-2"
                          >
                            {updateStatusMutation.isPending ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <img
                                src="/assets/generated/approve-status-button-icon-transparent.dim_32x32.png"
                                alt="Approve"
                                className="w-4 h-4"
                              />
                            )}
                            APPROVE
                          </Button>
                        )}
                        {canComplete(request.status) && (
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStatusUpdate(request.id, Variant_pending_completed_approved_rejected.completed);
                            }}
                            disabled={updateStatusMutation.isPending}
                            className="cyber-border cyber-cut-corner-sm bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border-cyan-400/30 hover:shadow-[0_0_15px_rgba(0,255,255,0.4)] transition-all duration-300 font-display text-xs flex items-center gap-2"
                          >
                            {updateStatusMutation.isPending ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <img
                                src="/assets/generated/complete-status-button-icon-transparent.dim_32x32.png"
                                alt="Complete"
                                className="w-4 h-4"
                              />
                            )}
                            COMPLETE
                          </Button>
                        )}
                      </div>
                    </div>
                  </CollapsibleContent>
                </div>
              </Collapsible>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
