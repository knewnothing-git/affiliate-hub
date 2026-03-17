import { useGetWalletBalances, useGetWalletCreditEvents } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Wallet, TrendingUp, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatFromMinorUnits, calculateTotalBalance } from '../../utils/money';

export default function WalletOverview() {
  const { data: balances, isLoading } = useGetWalletBalances();
  const { data: creditEvents } = useGetWalletCreditEvents();
  const [recentCredit, setRecentCredit] = useState<string | null>(null);
  const [previousTotal, setPreviousTotal] = useState<bigint>(0n);

  const totalValue = balances ? calculateTotalBalance(balances) : 0n;

  // Track recent credit events for animation
  useEffect(() => {
    if (creditEvents && creditEvents.length > 0) {
      const latestEvent = creditEvents[0];
      const eventKey = `${latestEvent.timestamp}-${latestEvent.amount}-${latestEvent.currency}`;
      
      setRecentCredit(eventKey);
      
      // Clear animation after 4 seconds
      const timer = setTimeout(() => {
        setRecentCredit(null);
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [creditEvents]);

  // Track balance changes for animation
  useEffect(() => {
    if (totalValue > previousTotal && previousTotal > 0n) {
      // Balance increased, trigger animation
      const timer = setTimeout(() => {
        setPreviousTotal(totalValue);
      }, 4000);
      return () => clearTimeout(timer);
    } else {
      setPreviousTotal(totalValue);
    }
  }, [totalValue, previousTotal]);

  if (isLoading) {
    return (
      <Card className="cyber-border cyber-cut-corner bg-card/80 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="font-display">WALLET OVERVIEW</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const hasRecentCredit = recentCredit !== null;

  return (
    <Card className="cyber-border cyber-cut-corner bg-card/80 backdrop-blur-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-display text-foreground">
          <Wallet className="h-5 w-5 text-primary" />
          WALLET OVERVIEW
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className={`p-6 cyber-holographic cyber-cut-corner cyber-border relative overflow-hidden group transition-all duration-500 ${hasRecentCredit ? 'cyber-credit-pulse' : ''}`}>
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 group-hover:from-primary/10 group-hover:via-secondary/10 group-hover:to-accent/10 transition-all duration-500" />
          {hasRecentCredit && (
            <>
              <div className="absolute inset-0 bg-gradient-to-br from-accent/30 via-primary/30 to-secondary/30 animate-pulse pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-accent/40 to-transparent animate-[cyber-slide-in_2s_ease-in-out_infinite] pointer-events-none" />
            </>
          )}
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-display text-muted-foreground">TOTAL BALANCE</p>
              {hasRecentCredit && (
                <div className="flex items-center gap-1 text-accent animate-bounce">
                  <Zap className="h-4 w-4 animate-pulse" />
                  <span className="text-xs font-display font-bold">AUTO-CREDITED</span>
                </div>
              )}
            </div>
            <p className={`text-5xl font-display text-primary mb-3 transition-all duration-500 ${hasRecentCredit ? 'text-shadow-glow-accent scale-105' : 'text-shadow-glow'}`}>
              ${formatFromMinorUnits(totalValue)}
            </p>
            <div className="flex items-center gap-2 text-sm">
              <TrendingUp className="h-4 w-4 text-accent" />
              <span className="font-body text-accent">+12.5% THIS MONTH</span>
            </div>
          </div>
        </div>

        {balances && balances.length > 0 ? (
          <div className="space-y-3">
            <p className="text-sm font-display text-muted-foreground">CURRENCY BREAKDOWN</p>
            {balances.map((balance, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 cyber-border cyber-cut-corner-sm bg-muted/30 backdrop-blur-sm hover:bg-muted/50 transition-all duration-300 group"
              >
                <div>
                  <p className="font-display text-sm text-foreground">{balance.currency}</p>
                  <p className="text-xs text-muted-foreground font-body">
                    <span className="text-primary">◆</span> Last sync: {new Date(Number(balance.lastSync) / 1000000).toLocaleDateString()}
                  </p>
                </div>
                <p className="text-xl font-display text-primary group-hover:text-shadow-glow transition-all duration-300">
                  {formatFromMinorUnits(balance.amount)} {balance.currency}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Wallet className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-30" />
            <p className="text-sm text-muted-foreground font-body">NO BALANCES YET</p>
          </div>
        )}

        {/* Recent Credit Events */}
        {creditEvents && creditEvents.length > 0 && (
          <div className="space-y-3 pt-4 border-t border-border/30">
            <div className="flex items-center justify-between">
              <p className="text-sm font-display text-muted-foreground">RECENT AUTO-CREDITS</p>
              <div className="flex items-center gap-1 px-2 py-1 cyber-border cyber-cut-corner-sm bg-accent/10">
                <Zap className="w-3 h-3 text-accent" />
                <span className="text-xs font-display text-accent">{creditEvents.length}</span>
              </div>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {creditEvents.slice(0, 5).map((event, index) => {
                const isLatest = index === 0 && hasRecentCredit;
                return (
                  <div
                    key={index}
                    className={`flex items-center justify-between p-3 cyber-border cyber-cut-corner-sm backdrop-blur-sm transition-all duration-500 group ${
                      isLatest 
                        ? 'bg-accent/30 cyber-glow-accent scale-105' 
                        : 'bg-accent/10 hover:bg-accent/20'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 cyber-cut-corner-sm flex items-center justify-center ${
                        isLatest ? 'bg-accent/50' : 'bg-accent/30'
                      }`}>
                        <Zap className={`w-4 h-4 text-accent ${isLatest ? 'animate-pulse' : ''}`} />
                      </div>
                      <div>
                        <p className="text-sm font-display text-foreground">{event.sourceNetwork}</p>
                        <p className="text-xs text-muted-foreground font-body">
                          {new Date(Number(event.timestamp) / 1000000).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg font-display text-accent transition-all duration-500 ${
                        isLatest 
                          ? 'text-shadow-glow-accent scale-110' 
                          : 'group-hover:text-shadow-glow-accent'
                      }`}>
                        +{formatFromMinorUnits(event.amount)}
                      </p>
                      <p className="text-xs text-muted-foreground font-body">{event.currency}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
