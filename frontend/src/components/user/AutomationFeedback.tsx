import { useGetUserAutomationProgress } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Activity, Clock } from 'lucide-react';
import { AutomationProgressStatus } from '../../backend';

export default function AutomationFeedback() {
  const { data: automationProgress, isLoading } = useGetUserAutomationProgress();

  if (isLoading) {
    return (
      <Card className="cyber-border cyber-cut-corner bg-card/80 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="font-display">AUTOMATION STATUS</CardTitle>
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

  if (!automationProgress) {
    return null;
  }

  const getStatusLight = (status: AutomationProgressStatus) => {
    switch (status) {
      case AutomationProgressStatus.active:
        return {
          color: 'bg-green-500',
          glow: 'shadow-[0_0_10px_rgba(34,197,94,0.5),0_0_20px_rgba(34,197,94,0.3)]',
          label: 'ACTIVE',
          textColor: 'text-green-400',
        };
      case AutomationProgressStatus.syncing:
        return {
          color: 'bg-orange-500',
          glow: 'shadow-[0_0_10px_rgba(249,115,22,0.5),0_0_20px_rgba(249,115,22,0.3)]',
          label: 'SYNCING',
          textColor: 'text-orange-400',
        };
      case AutomationProgressStatus.error:
        return {
          color: 'bg-red-500',
          glow: 'shadow-[0_0_10px_rgba(239,68,68,0.5),0_0_20px_rgba(239,68,68,0.3)]',
          label: 'ERROR',
          textColor: 'text-red-400',
        };
      case AutomationProgressStatus.completed:
        return {
          color: 'bg-green-500',
          glow: 'shadow-[0_0_10px_rgba(34,197,94,0.5),0_0_20px_rgba(34,197,94,0.3)]',
          label: 'COMPLETED',
          textColor: 'text-green-400',
        };
      case AutomationProgressStatus.idle:
      default:
        return {
          color: 'bg-muted-foreground',
          glow: '',
          label: 'IDLE',
          textColor: 'text-muted-foreground',
        };
    }
  };

  const enrollmentStatus = getStatusLight(automationProgress.enrollmentState);
  const accountSyncStatus = getStatusLight(automationProgress.accountSyncState);
  const earningsSyncStatus = getStatusLight(automationProgress.earningsSyncState);
  const walletCreditStatus = getStatusLight(automationProgress.walletCreditState);

  return (
    <Card className="cyber-border cyber-cut-corner bg-card/80 backdrop-blur-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-display text-foreground">
          <Activity className="h-5 w-5 text-primary" />
          AUTOMATION STATUS
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Status Lights Grid */}
        <div className="grid grid-cols-2 gap-4">
          {/* Enrollment Status */}
          <div className="cyber-border cyber-cut-corner-sm bg-muted/20 backdrop-blur-sm p-4">
            <div className="flex items-center gap-3 mb-2">
              <div
                className={`w-3 h-3 rounded-full ${enrollmentStatus.color} ${enrollmentStatus.glow} animate-pulse`}
              />
              <p className="text-xs font-display text-muted-foreground">ENROLLMENT</p>
            </div>
            <p className={`text-sm font-display ${enrollmentStatus.textColor}`}>
              {enrollmentStatus.label}
            </p>
          </div>

          {/* Account Sync Status */}
          <div className="cyber-border cyber-cut-corner-sm bg-muted/20 backdrop-blur-sm p-4">
            <div className="flex items-center gap-3 mb-2">
              <div
                className={`w-3 h-3 rounded-full ${accountSyncStatus.color} ${accountSyncStatus.glow} animate-pulse`}
              />
              <p className="text-xs font-display text-muted-foreground">ACCOUNT SYNC</p>
            </div>
            <p className={`text-sm font-display ${accountSyncStatus.textColor}`}>
              {accountSyncStatus.label}
            </p>
          </div>

          {/* Earnings Sync Status */}
          <div className="cyber-border cyber-cut-corner-sm bg-muted/20 backdrop-blur-sm p-4">
            <div className="flex items-center gap-3 mb-2">
              <div
                className={`w-3 h-3 rounded-full ${earningsSyncStatus.color} ${earningsSyncStatus.glow} animate-pulse`}
              />
              <p className="text-xs font-display text-muted-foreground">EARNINGS SYNC</p>
            </div>
            <p className={`text-sm font-display ${earningsSyncStatus.textColor}`}>
              {earningsSyncStatus.label}
            </p>
          </div>

          {/* Wallet Credit Status */}
          <div className="cyber-border cyber-cut-corner-sm bg-muted/20 backdrop-blur-sm p-4">
            <div className="flex items-center gap-3 mb-2">
              <div
                className={`w-3 h-3 rounded-full ${walletCreditStatus.color} ${walletCreditStatus.glow} animate-pulse`}
              />
              <p className="text-xs font-display text-muted-foreground">WALLET CREDIT</p>
            </div>
            <p className={`text-sm font-display ${walletCreditStatus.textColor}`}>
              {walletCreditStatus.label}
            </p>
          </div>
        </div>

        {/* Last Sync Data */}
        {automationProgress.lastSyncs.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              <p className="text-sm font-display text-muted-foreground">LAST SYNC DATA</p>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {automationProgress.lastSyncs.map((sync, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 cyber-border cyber-cut-corner-sm bg-muted/10 backdrop-blur-sm hover:bg-muted/20 transition-all duration-300"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src="/assets/generated/network-icon-transparent.dim_32x32.png"
                      alt="Network"
                      className="w-6 h-6 opacity-70"
                    />
                    <div>
                      <p className="text-sm font-display text-foreground">{sync.networkName}</p>
                      <p className="text-xs text-muted-foreground font-body">
                        {new Date(Number(sync.timestamp) / 1000000).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <img
                    src="/assets/generated/sync-timestamp-icon-transparent.dim_24x24.png"
                    alt="Synced"
                    className="w-5 h-5 opacity-50"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {automationProgress.lastSyncs.length === 0 && (
          <div className="text-center py-6">
            <div className="w-12 h-12 cyber-cut-corner-sm bg-muted/30 flex items-center justify-center mx-auto mb-3">
              <Clock className="w-6 h-6 text-muted-foreground opacity-30" />
            </div>
            <p className="text-sm text-muted-foreground font-body">NO SYNC DATA YET</p>
            <p className="text-xs text-muted-foreground/70 font-body mt-1">
              Sync data will appear here after automation tasks run
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
