import { useGetTransactions } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowDownRight, ArrowUpRight, RefreshCw, History } from 'lucide-react';
import { TransactionType, TransactionStatus } from '../../backend';
import { formatFromMinorUnits } from '../../utils/money';

export default function TransactionHistory() {
  const { data: transactions, isLoading } = useGetTransactions();

  const getTransactionIcon = (type: TransactionType) => {
    if (type === TransactionType.deposit) {
      return <ArrowDownRight className="h-4 w-4 text-primary" />;
    } else if (type === TransactionType.withdrawal) {
      return <ArrowUpRight className="h-4 w-4 text-secondary" />;
    } else {
      return <RefreshCw className="h-4 w-4 text-accent" />;
    }
  };

  const getStatusBadge = (status: TransactionStatus) => {
    if (status === TransactionStatus.completed) {
      return <Badge variant="outline" className="font-display text-xs cyber-cut-corner-sm border-primary text-primary">COMPLETED</Badge>;
    } else if (status === TransactionStatus.pending) {
      return <Badge variant="outline" className="font-display text-xs cyber-cut-corner-sm border-accent text-accent">PENDING</Badge>;
    } else if (status === TransactionStatus.failed) {
      return <Badge variant="outline" className="font-display text-xs cyber-cut-corner-sm border-destructive text-destructive">FAILED</Badge>;
    } else {
      return <Badge variant="outline" className="font-display text-xs cyber-cut-corner-sm border-secondary text-secondary">REVIEW</Badge>;
    }
  };

  if (isLoading) {
    return (
      <Card className="cyber-border cyber-cut-corner bg-card/80 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="font-display">TRANSACTION HISTORY</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="cyber-border cyber-cut-corner bg-card/80 backdrop-blur-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-display text-foreground">
          <History className="h-5 w-5 text-primary" />
          TRANSACTION HISTORY
        </CardTitle>
      </CardHeader>
      <CardContent>
        {transactions && transactions.length > 0 ? (
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-3">
              {transactions.map((tx) => (
                <div
                  key={tx.id.toString()}
                  className="flex items-center justify-between p-4 cyber-border cyber-cut-corner-sm bg-muted/30 backdrop-blur-sm hover:bg-muted/50 transition-all duration-300 group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 cyber-cut-corner-sm bg-primary/10 flex items-center justify-center group-hover:cyber-glow transition-all duration-300">
                      {getTransactionIcon(tx.transactionType)}
                    </div>
                    <div>
                      <p className="font-display text-sm text-foreground">
                        {tx.transactionType === TransactionType.deposit && 'DEPOSIT'}
                        {tx.transactionType === TransactionType.withdrawal && 'WITHDRAWAL'}
                        {tx.transactionType === TransactionType.conversion && 'CONVERSION'}
                      </p>
                      <p className="text-xs text-muted-foreground font-body">
                        <span className="text-primary">◆</span> {new Date(Number(tx.timestamp) / 1000000).toLocaleDateString()} • {tx.currency}
                      </p>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="font-display text-lg text-primary">
                      {tx.transactionType === TransactionType.withdrawal ? '-' : '+'}
                      {formatFromMinorUnits(tx.amount < 0n ? -tx.amount : tx.amount)} {tx.currency}
                    </p>
                    {getStatusBadge(tx.status)}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        ) : (
          <div className="text-center py-12">
            <History className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-30" />
            <p className="text-sm text-muted-foreground font-body">NO TRANSACTIONS YET</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
