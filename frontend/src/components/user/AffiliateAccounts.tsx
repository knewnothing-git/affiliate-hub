import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  useGetCallerAffiliateAccounts,
  useCreateMockAffiliateAccount,
  useSimulateStatusChangeForAllAccounts,
  useGetActiveAffiliateEnrollments,
} from '../../hooks/useQueries';
import { Server, RefreshCw, Activity, Eye, EyeOff, Copy, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';

export default function AffiliateAccounts() {
  const { data: accounts, isLoading } = useGetCallerAffiliateAccounts();
  const { data: enrollments } = useGetActiveAffiliateEnrollments();
  const createAccountMutation = useCreateMockAffiliateAccount();
  const simulateStatusMutation = useSimulateStatusChangeForAllAccounts();
  const [visibleCredentials, setVisibleCredentials] = useState<Set<string>>(new Set());

  // Automatically create mock accounts for enrolled networks that don't have accounts yet
  useEffect(() => {
    if (enrollments && accounts) {
      const accountNetworks = new Set(accounts.map((acc) => acc.networkName));
      const missingNetworks = enrollments.filter(
        (enrollment) => !accountNetworks.has(enrollment.networkName)
      );

      if (missingNetworks.length > 0 && !createAccountMutation.isPending) {
        missingNetworks.forEach((enrollment) => {
          createAccountMutation.mutate(enrollment.networkName);
        });
      }
    }
  }, [enrollments, accounts]);

  const handleSimulateStatusChange = async () => {
    try {
      await simulateStatusMutation.mutateAsync();
      toast.success('Connection statuses updated!');
    } catch (error) {
      console.error('Status simulation error:', error);
      toast.error('Failed to update connection statuses.');
    }
  };

  const toggleCredentialVisibility = (networkName: string) => {
    setVisibleCredentials((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(networkName)) {
        newSet.delete(networkName);
      } else {
        newSet.add(networkName);
      }
      return newSet;
    });
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  const getStatusIcon = (status: any) => {
    if (status.__kind__ === 'connected') {
      return (
        <img
          src="/assets/generated/connection-status-connected-transparent.dim_64x64.png"
          alt="Connected"
          className="w-5 h-5"
        />
      );
    } else if (status.__kind__ === 'disconnected') {
      return (
        <img
          src="/assets/generated/connection-status-disconnected-transparent.dim_64x64.png"
          alt="Disconnected"
          className="w-5 h-5"
        />
      );
    } else if (status.__kind__ === 'error') {
      return (
        <img
          src="/assets/generated/connection-status-error-transparent.dim_64x64.png"
          alt="Error"
          className="w-5 h-5"
        />
      );
    }
    return <Activity className="w-5 h-5 text-muted-foreground" />;
  };

  const getStatusColor = (status: any) => {
    if (status.__kind__ === 'connected') {
      return 'text-primary border-primary/30 bg-primary/10 cyber-glow';
    } else if (status.__kind__ === 'disconnected') {
      return 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10';
    } else if (status.__kind__ === 'error') {
      return 'text-destructive border-destructive/30 bg-destructive/10';
    }
    return 'text-muted-foreground border-muted/30 bg-muted/10';
  };

  const getStatusLabel = (status: any) => {
    if (status.__kind__ === 'connected') {
      return 'CONNECTED';
    } else if (status.__kind__ === 'disconnected') {
      return 'DISCONNECTED';
    } else if (status.__kind__ === 'error') {
      return `ERROR: ${status.error}`;
    }
    return 'UNKNOWN';
  };

  if (isLoading) {
    return (
      <Card className="cyber-border cyber-cut-corner bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="font-display text-foreground flex items-center gap-3">
            <div className="w-10 h-10 cyber-cut-corner-sm bg-accent/20 flex items-center justify-center">
              <Server className="w-5 h-5 text-accent" />
            </div>
            AFFILIATE ACCOUNTS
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

  if (!accounts || accounts.length === 0) {
    return null;
  }

  return (
    <Card className="cyber-border cyber-cut-corner bg-card/50 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="font-display text-foreground flex items-center gap-3">
            <div className="w-10 h-10 cyber-cut-corner-sm bg-accent/20 flex items-center justify-center cyber-glow">
              <Server className="w-5 h-5 text-accent" />
            </div>
            AFFILIATE ACCOUNTS
          </CardTitle>
          <Button
            onClick={handleSimulateStatusChange}
            disabled={simulateStatusMutation.isPending}
            variant="outline"
            size="sm"
            className="cyber-border cyber-cut-corner-sm font-display"
          >
            {simulateStatusMutation.isPending ? (
              <>
                <Activity className="w-4 h-4 mr-2 animate-spin" />
                UPDATING...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                REFRESH STATUS
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {accounts.map((account, index) => {
          const isVisible = visibleCredentials.has(account.networkName);
          return (
            <div
              key={`${account.networkName}-${index}`}
              className="cyber-border cyber-cut-corner-sm bg-background/50 p-4 hover:bg-background/70 transition-colors"
            >
              <div className="space-y-3">
                {/* Header with network name and status */}
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 cyber-cut-corner-sm bg-accent/20 flex items-center justify-center">
                      {getStatusIcon(account.connectionStatus)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display text-base text-foreground truncate">
                        {account.networkName}
                      </p>
                      <p className="text-xs text-muted-foreground font-body">
                        Network ID: {account.networkId}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={`cyber-cut-corner-sm font-display text-xs ${getStatusColor(
                      account.connectionStatus
                    )}`}
                  >
                    {getStatusLabel(account.connectionStatus)}
                  </Badge>
                </div>

                {/* Credentials section */}
                <div className="cyber-border cyber-cut-corner-sm bg-muted/20 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-display text-muted-foreground">CREDENTIALS</p>
                    <Button
                      onClick={() => toggleCredentialVisibility(account.networkName)}
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-xs"
                    >
                      {isVisible ? (
                        <>
                          <EyeOff className="w-3 h-3 mr-1" />
                          HIDE
                        </>
                      ) : (
                        <>
                          <Eye className="w-3 h-3 mr-1" />
                          SHOW
                        </>
                      )}
                    </Button>
                  </div>

                  {isVisible && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-muted-foreground font-body mb-1">API Key</p>
                          <p className="text-xs font-mono text-foreground truncate bg-background/50 px-2 py-1 rounded">
                            {account.apiKey}
                          </p>
                        </div>
                        <Button
                          onClick={() => copyToClipboard(account.apiKey, 'API Key')}
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 flex-shrink-0"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-muted-foreground font-body mb-1">Network ID</p>
                          <p className="text-xs font-mono text-foreground truncate bg-background/50 px-2 py-1 rounded">
                            {account.networkId}
                          </p>
                        </div>
                        <Button
                          onClick={() => copyToClipboard(account.networkId, 'Network ID')}
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 flex-shrink-0"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Last updated timestamp */}
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-body">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>
                    Last updated: {new Date(Number(account.lastUpdated) / 1000000).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        <div className="cyber-border cyber-cut-corner-sm bg-accent/10 border-accent/30 p-3 mt-4">
          <p className="text-xs text-muted-foreground font-body leading-relaxed">
            <span className="text-accent">◆</span> Mock credentials are generated for testing. Use
            the refresh button to simulate connection status changes.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
