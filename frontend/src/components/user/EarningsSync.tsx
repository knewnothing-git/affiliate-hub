import { useGetCallerSyncDetails, useTriggerManualSync, useGetWalletCreditEvents } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { RefreshCw, CheckCircle2, AlertCircle, Loader2, DollarSign, TrendingUp, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { useEffect, useState } from 'react';

export default function EarningsSync() {
  const { data: syncDetails, isLoading } = useGetCallerSyncDetails();
  const { data: creditEvents } = useGetWalletCreditEvents();
  const triggerSyncMutation = useTriggerManualSync();
  const [justSynced, setJustSynced] = useState(false);

  // Track when sync completes to show animation
  useEffect(() => {
    if (syncDetails?.status && 'upToDate' in syncDetails.status && triggerSyncMutation.isSuccess) {
      setJustSynced(true);
      const timer = setTimeout(() => {
        setJustSynced(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [syncDetails?.status, triggerSyncMutation.isSuccess]);

  const handleManualSync = async () => {
    try {
      await triggerSyncMutation.mutateAsync();
      toast.success('Earnings synced and wallet auto-credited successfully!', {
        description: 'Your wallet balance has been updated with new earnings.',
        duration: 4000,
      });
    } catch (error) {
      console.error('Sync error:', error);
      toast.error('Failed to sync earnings. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <Card className="cyber-border cyber-cut-corner bg-card/80 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="font-display">EARNINGS SYNC</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const getSyncStatusDisplay = () => {
    if (!syncDetails) {
      return {
        icon: <AlertCircle className="w-5 h-5" />,
        text: 'NO SYNC DATA',
        color: 'text-muted-foreground',
        glowClass: '',
      };
    }

    const status = syncDetails.status;
    if ('syncing' in status) {
      return {
        icon: <Loader2 className="w-5 h-5 animate-spin" />,
        text: 'SYNCING & AUTO-CREDITING',
        color: 'text-accent',
        glowClass: 'cyber-glow-accent',
      };
    } else if ('upToDate' in status) {
      return {
        icon: <CheckCircle2 className="w-5 h-5" />,
        text: 'UP TO DATE',
        color: 'text-primary',
        glowClass: justSynced ? 'cyber-glow' : '',
      };
    } else if ('error' in status) {
      return {
        icon: <AlertCircle className="w-5 h-5" />,
        text: 'ERROR',
        color: 'text-destructive',
        glowClass: '',
      };
    }

    return {
      icon: <AlertCircle className="w-5 h-5" />,
      text: 'UNKNOWN',
      color: 'text-muted-foreground',
      glowClass: '',
    };
  };

  const statusDisplay = getSyncStatusDisplay();
  const isSyncing = syncDetails?.status && 'syncing' in syncDetails.status;
  const hasRecentCredits = creditEvents && creditEvents.length > 0;

  return (
    <Card className="cyber-border cyber-cut-corner bg-card/80 backdrop-blur-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-display text-foreground">
          <TrendingUp className="h-5 w-5 text-accent" />
          EARNINGS SYNC
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Sync Status Display */}
        <div className={`p-6 cyber-border cyber-cut-corner-sm bg-muted/30 backdrop-blur-sm relative overflow-hidden transition-all duration-500 ${statusDisplay.glowClass} ${justSynced ? 'cyber-credit-pulse' : ''}`}>
          {justSynced && (
            <div className="absolute inset-0 bg-gradient-to-br from-accent/20 via-primary/20 to-secondary/20 animate-pulse pointer-events-none" />
          )}
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 cyber-cut-corner-sm bg-card/50 flex items-center justify-center ${statusDisplay.color}`}>
                  {statusDisplay.icon}
                </div>
                <div>
                  <p className="text-xs font-display text-muted-foreground">STATUS</p>
                  <p className={`text-lg font-display ${statusDisplay.color} ${justSynced ? 'text-shadow-glow' : ''}`}>
                    {statusDisplay.text}
                  </p>
                </div>
              </div>
              <Button
                onClick={handleManualSync}
                disabled={triggerSyncMutation.isPending || isSyncing}
                className="cyber-border cyber-cut-corner-sm bg-primary hover:bg-primary/90 text-primary-foreground font-display cyber-glow"
                size="sm"
              >
                {triggerSyncMutation.isPending || isSyncing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    SYNCING
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    SYNC NOW
                  </>
                )}
              </Button>
            </div>

            {/* Animated Progress Bar for Syncing State */}
            {isSyncing && (
              <div className="relative h-2 bg-muted rounded-full overflow-hidden mb-4">
                <div className="absolute inset-0 bg-gradient-to-r from-primary via-accent to-secondary animate-pulse" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-[cyber-slide-in_1.5s_ease-in-out_infinite]" />
              </div>
            )}

            {/* Auto-Credit Active Indicator */}
            {hasRecentCredits && (
              <div className={`flex items-center gap-2 p-3 cyber-border cyber-cut-corner-sm transition-all duration-500 ${
                justSynced ? 'bg-accent/30 cyber-glow-accent' : 'bg-accent/10'
              }`}>
                <Zap className={`w-4 h-4 text-accent ${justSynced ? 'animate-pulse' : ''}`} />
                <div className="flex-1">
                  <p className="text-xs font-display text-accent font-bold">AUTO-CREDIT ACTIVE</p>
                  <p className="text-xs text-muted-foreground font-body">
                    Wallet automatically credited with {creditEvents.length} transaction{creditEvents.length !== 1 ? 's' : ''}
                  </p>
                </div>
                {justSynced && (
                  <div className="px-2 py-1 cyber-border cyber-cut-corner-sm bg-accent/20">
                    <span className="text-xs font-display text-accent">NEW</span>
                  </div>
                )}
              </div>
            )}

            {/* Last Sync Time */}
            {syncDetails && (
              <div className="pt-4 border-t border-border/30 mt-4">
                <p className="text-xs font-body text-muted-foreground">
                  <span className="text-primary">◆</span> Last synced:{' '}
                  {new Date(Number(syncDetails.lastSync) / 1000000).toLocaleString()}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Earnings Display */}
        {syncDetails && syncDetails.recentEarnings.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-display text-muted-foreground">RECENT EARNINGS</p>
              <div className="flex items-center gap-1 text-xs text-accent">
                <Zap className="w-3 h-3 animate-pulse" />
                <span className="font-display font-bold">AUTO-CREDITED</span>
              </div>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {syncDetails.recentEarnings.slice(0, 5).map((earning, index) => {
                const isLatest = index === 0 && justSynced;
                return (
                  <div
                    key={index}
                    className={`flex items-center justify-between p-3 cyber-border cyber-cut-corner-sm backdrop-blur-sm transition-all duration-500 group ${
                      isLatest 
                        ? 'bg-accent/30 cyber-glow-accent scale-105' 
                        : 'bg-muted/20 hover:bg-muted/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 cyber-cut-corner-sm flex items-center justify-center ${
                        isLatest ? 'bg-accent/50' : 'bg-accent/20'
                      }`}>
                        <DollarSign className={`w-4 h-4 text-accent ${isLatest ? 'animate-pulse' : ''}`} />
                      </div>
                      <div>
                        <p className="text-sm font-display text-foreground">{earning.network}</p>
                        <p className="text-xs text-muted-foreground font-body">
                          {new Date(Number(earning.timestamp) / 1000000).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg font-display text-accent transition-all duration-500 ${
                        isLatest 
                          ? 'text-shadow-glow-accent scale-110' 
                          : 'group-hover:text-shadow-glow-accent'
                      }`}>
                        +{(Number(earning.amount) / 100).toFixed(2)}
                      </p>
                      <p className="text-xs text-muted-foreground font-body">{earning.currency}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty State */}
        {syncDetails && syncDetails.recentEarnings.length === 0 && (
          <div className="text-center py-8">
            <div className="w-16 h-16 cyber-cut-corner-sm bg-muted/30 flex items-center justify-center mx-auto mb-4">
              <DollarSign className="w-8 h-8 text-muted-foreground opacity-30" />
            </div>
            <p className="text-sm text-muted-foreground font-body">NO EARNINGS YET</p>
            <p className="text-xs text-muted-foreground/70 font-body mt-1">
              Earnings will appear here after synchronization
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
