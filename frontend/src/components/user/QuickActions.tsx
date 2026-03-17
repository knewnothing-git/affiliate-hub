import { useState, useMemo } from 'react';
import { useAddTransaction, useCreateWithdrawalRequest, useCalculateWithdrawalFees, useConfirmWithdrawalRequest, useGetWalletBalances } from '../../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowDownRight, ArrowUpRight, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { TransactionType } from '../../backend';
import { parseToMinorUnits, formatFromMinorUnits } from '../../utils/money';

export default function QuickActions() {
  const addTransaction = useAddTransaction();
  const createWithdrawalRequest = useCreateWithdrawalRequest();
  const confirmWithdrawalRequest = useConfirmWithdrawalRequest();
  const { data: walletBalances } = useGetWalletBalances();
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [depositData, setDepositData] = useState({ currency: 'USD', amount: '' });
  const [withdrawData, setWithdrawData] = useState({ currency: 'USD', amount: '' });
  const [withdrawalSuccess, setWithdrawalSuccess] = useState(false);
  const [pendingRequestId, setPendingRequestId] = useState<bigint | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Calculate withdrawal amount in minor units using the money utility
  const withdrawalAmount = useMemo(() => {
    return parseToMinorUnits(withdrawData.amount);
  }, [withdrawData.amount]);

  // Get available balance for selected currency
  const availableBalance = useMemo(() => {
    if (!walletBalances || !withdrawData.currency) return 0n;
    const balance = walletBalances.find(b => b.currency === withdrawData.currency);
    return balance ? balance.amount : 0n;
  }, [walletBalances, withdrawData.currency]);

  // Validate withdrawal amount against balance
  const balanceValidationError = useMemo(() => {
    if (withdrawalAmount <= 0n) return null;
    if (withdrawalAmount > availableBalance) {
      const availableFormatted = formatFromMinorUnits(availableBalance);
      const requestedFormatted = formatFromMinorUnits(withdrawalAmount);
      return `Insufficient balance: you have ${availableFormatted} ${withdrawData.currency} but requested ${requestedFormatted} ${withdrawData.currency}`;
    }
    return null;
  }, [withdrawalAmount, availableBalance, withdrawData.currency]);

  const { data: feeBreakdown, isLoading: isCalculatingFees } = useCalculateWithdrawalFees(
    withdrawalAmount,
    withdrawData.currency
  );

  const handleDeposit = async () => {
    if (!depositData.amount || parseFloat(depositData.amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    try {
      const amount = parseToMinorUnits(depositData.amount);
      await addTransaction.mutateAsync({
        currency: depositData.currency,
        amount,
        transactionType: TransactionType.deposit,
      });
      toast.success('Deposit initiated successfully');
      setIsDepositOpen(false);
      setDepositData({ currency: 'USD', amount: '' });
    } catch (error) {
      toast.error('Failed to initiate deposit');
      console.error(error);
    }
  };

  const handleWithdrawRequest = async () => {
    setValidationError(null);

    if (!withdrawData.amount || parseFloat(withdrawData.amount) <= 0) {
      setValidationError('Please enter a valid amount');
      return;
    }

    if (balanceValidationError) {
      setValidationError(balanceValidationError);
      return;
    }

    try {
      const amount = parseToMinorUnits(withdrawData.amount);
      const result = await createWithdrawalRequest.mutateAsync({
        amount,
        currency: withdrawData.currency,
      });

      if (result.__kind__ === 'error') {
        setValidationError(result.error);
        toast.error(result.error, {
          className: 'cyber-border bg-card/95 backdrop-blur-sm border-destructive/30',
        });
        return;
      }

      setPendingRequestId(result.success.id);
      setIsWithdrawOpen(false);
      setIsConfirmationOpen(true);
      setValidationError(null);
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to submit withdrawal request';
      setValidationError(errorMessage);
      toast.error(errorMessage, {
        className: 'cyber-border bg-card/95 backdrop-blur-sm border-destructive/30',
      });
      console.error(error);
    }
  };

  const handleConfirmWithdrawal = async () => {
    if (!pendingRequestId || !feeBreakdown) {
      toast.error('Unable to confirm withdrawal');
      return;
    }

    try {
      await confirmWithdrawalRequest.mutateAsync({
        requestId: pendingRequestId,
        calculatedAmount: feeBreakdown.netAmount,
      });
      setWithdrawalSuccess(true);
      setTimeout(() => {
        setWithdrawalSuccess(false);
        setIsConfirmationOpen(false);
        setWithdrawData({ currency: 'USD', amount: '' });
        setPendingRequestId(null);
      }, 2500);
      toast.success('Withdrawal confirmed successfully');
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to confirm withdrawal';
      toast.error(errorMessage);
      console.error(error);
    }
  };

  const handleCancelConfirmation = () => {
    setIsConfirmationOpen(false);
    setPendingRequestId(null);
    setWithdrawData({ currency: 'USD', amount: '' });
  };

  return (
    <Card className="cyber-border cyber-cut-corner bg-card/80 backdrop-blur-md sticky top-24">
      <CardHeader>
        <CardTitle className="font-display text-foreground">QUICK ACTIONS</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Dialog open={isDepositOpen} onOpenChange={setIsDepositOpen}>
          <DialogTrigger asChild>
            <Button className="w-full font-display cyber-cut-corner-sm cyber-border-primary hover:cyber-glow transition-all duration-300 bg-primary/10 hover:bg-primary/20 text-primary" variant="outline">
              <ArrowDownRight className="mr-2 h-4 w-4" />
              DEPOSIT FUNDS
            </Button>
          </DialogTrigger>
          <DialogContent className="cyber-border cyber-cut-corner bg-card/95 backdrop-blur-md">
            <DialogHeader>
              <DialogTitle className="font-display text-primary">DEPOSIT FUNDS</DialogTitle>
              <DialogDescription className="font-body">Add funds to your wallet</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="depositCurrency" className="font-display text-sm">CURRENCY</Label>
                <Select
                  value={depositData.currency}
                  onValueChange={(value) => setDepositData({ ...depositData, currency: value })}
                >
                  <SelectTrigger className="cyber-border cyber-cut-corner-sm bg-input/50 font-body">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="cyber-border cyber-cut-corner bg-card/95 backdrop-blur-md">
                    <SelectItem value="USD" className="font-body">USD</SelectItem>
                    <SelectItem value="EUR" className="font-body">EUR</SelectItem>
                    <SelectItem value="GBP" className="font-body">GBP</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="depositAmount" className="font-display text-sm">AMOUNT</Label>
                <Input
                  id="depositAmount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={depositData.amount}
                  onChange={(e) => setDepositData({ ...depositData, amount: e.target.value })}
                  className="cyber-border cyber-cut-corner-sm bg-input/50 font-body"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDepositOpen(false)} className="cyber-cut-corner-sm font-display">
                CANCEL
              </Button>
              <Button onClick={handleDeposit} disabled={addTransaction.isPending} className="cyber-cut-corner-sm font-display cyber-glow bg-gradient-to-r from-primary to-secondary">
                {addTransaction.isPending ? 'PROCESSING...' : 'DEPOSIT'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isWithdrawOpen} onOpenChange={(open) => {
          setIsWithdrawOpen(open);
          if (!open) {
            setWithdrawData({ currency: 'USD', amount: '' });
            setValidationError(null);
          }
        }}>
          <DialogTrigger asChild>
            <Button className="w-full font-display cyber-cut-corner-sm cyber-border-secondary hover:cyber-glow-secondary transition-all duration-300 bg-secondary/10 hover:bg-secondary/20 text-secondary" variant="outline">
              <ArrowUpRight className="mr-2 h-4 w-4" />
              WITHDRAW FUNDS
            </Button>
          </DialogTrigger>
          <DialogContent className="cyber-border cyber-cut-corner bg-card/95 backdrop-blur-md max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display text-secondary">WITHDRAW FUNDS</DialogTitle>
              <DialogDescription className="font-body">Request a withdrawal from your wallet</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="withdrawCurrency" className="font-display text-sm">CURRENCY</Label>
                <Select
                  value={withdrawData.currency}
                  onValueChange={(value) => {
                    setWithdrawData({ ...withdrawData, currency: value });
                    setValidationError(null);
                  }}
                >
                  <SelectTrigger className="cyber-border cyber-cut-corner-sm bg-input/50 font-body">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="cyber-border cyber-cut-corner bg-card/95 backdrop-blur-md">
                    <SelectItem value="USD" className="font-body">USD</SelectItem>
                    <SelectItem value="EUR" className="font-body">EUR</SelectItem>
                    <SelectItem value="GBP" className="font-body">GBP</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="withdrawAmount" className="font-display text-sm">AMOUNT</Label>
                  <span className="text-xs text-muted-foreground font-body">
                    Available: {formatFromMinorUnits(availableBalance)} {withdrawData.currency}
                  </span>
                </div>
                <Input
                  id="withdrawAmount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={withdrawData.amount}
                  onChange={(e) => {
                    setWithdrawData({ ...withdrawData, amount: e.target.value });
                    setValidationError(null);
                  }}
                  className={`cyber-border cyber-cut-corner-sm bg-input/50 font-body ${
                    balanceValidationError ? 'border-destructive/50' : ''
                  }`}
                />
              </div>

              {/* Validation Error Display */}
              {(validationError || balanceValidationError) && (
                <div className="flex items-start gap-2 p-3 cyber-border cyber-cut-corner-sm bg-destructive/10 border-destructive/30">
                  <AlertCircle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
                  <p className="text-xs font-body text-destructive">
                    {validationError || balanceValidationError}
                  </p>
                </div>
              )}

              {/* Fee Breakdown Section */}
              {withdrawalAmount > 0n && !balanceValidationError && (
                <div className="space-y-3 pt-2">
                  <div className="cyber-border cyber-cut-corner-sm bg-secondary/5 p-4 space-y-2">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-secondary/50 to-transparent" />
                      <span className="font-display text-xs text-secondary">FEE BREAKDOWN</span>
                      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-secondary/50 to-transparent" />
                    </div>

                    {isCalculatingFees ? (
                      <div className="flex items-center justify-center py-4">
                        <div className="animate-spin h-5 w-5 border-2 border-secondary border-t-transparent rounded-full" />
                      </div>
                    ) : feeBreakdown ? (
                      <div className="space-y-2 font-body text-sm">
                        <div className="flex justify-between text-muted-foreground">
                          <span>Original Amount:</span>
                          <span className="font-display text-foreground">
                            {formatFromMinorUnits(feeBreakdown.originalAmount)} {withdrawData.currency}
                          </span>
                        </div>
                        <div className="h-px bg-border/50" />
                        <div className="flex justify-between text-muted-foreground">
                          <span>Platform Fee:</span>
                          <span className="text-secondary">
                            -{formatFromMinorUnits(feeBreakdown.platformFeeAmount)} {withdrawData.currency}
                          </span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                          <span>Exchange Fee:</span>
                          <span className="text-secondary">
                            -{formatFromMinorUnits(feeBreakdown.exchangeFeeAmount)} {withdrawData.currency}
                          </span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                          <span>Conversion Fee:</span>
                          <span className="text-secondary">
                            -{formatFromMinorUnits(feeBreakdown.conversionFeeAmount)} {withdrawData.currency}
                          </span>
                        </div>
                        <div className="h-px bg-border/50" />
                        <div className="flex justify-between font-display text-base">
                          <span className="text-secondary">Total Fees:</span>
                          <span className="text-secondary cyber-glow-secondary">
                            -{formatFromMinorUnits(feeBreakdown.totalFees)} {withdrawData.currency}
                          </span>
                        </div>
                        <div className="h-px bg-gradient-to-r from-secondary/50 via-accent/50 to-secondary/50" />
                        <div className="flex justify-between font-display text-lg pt-1">
                          <span className="text-accent">Net Amount:</span>
                          <span className="text-accent cyber-glow">
                            {formatFromMinorUnits(feeBreakdown.netAmount)} {withdrawData.currency}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-destructive text-sm py-2">
                        <AlertCircle className="h-4 w-4" />
                        <span className="font-body">Fee calculation unavailable. Please contact support.</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsWithdrawOpen(false)} className="cyber-cut-corner-sm font-display">
                CANCEL
              </Button>
              <Button 
                onClick={handleWithdrawRequest} 
                disabled={createWithdrawalRequest.isPending || !feeBreakdown || !!balanceValidationError} 
                className="cyber-cut-corner-sm font-display cyber-glow-secondary bg-gradient-to-r from-secondary to-accent"
              >
                {createWithdrawalRequest.isPending ? 'PROCESSING...' : 'REVIEW WITHDRAWAL'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Confirmation Modal */}
        <Dialog open={isConfirmationOpen} onOpenChange={(open) => {
          if (!open && !withdrawalSuccess) {
            handleCancelConfirmation();
          }
        }}>
          <DialogContent className="cyber-border cyber-cut-corner bg-card/95 backdrop-blur-md max-w-md">
            {!withdrawalSuccess ? (
              <>
                <DialogHeader>
                  <DialogTitle className="font-display text-accent text-xl">CONFIRM WITHDRAWAL</DialogTitle>
                  <DialogDescription className="font-body">
                    Review your withdrawal details before confirming
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {/* Holographic Background Effect */}
                  <div className="relative cyber-border cyber-cut-corner bg-gradient-to-br from-secondary/10 via-accent/5 to-primary/10 p-6 space-y-4 overflow-hidden">
                    <div className="absolute inset-0 bg-[url('/assets/generated/holographic-panel-texture.dim_512x512.png')] opacity-10 bg-cover" />
                    <div className="relative z-10 space-y-4">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
                        <span className="font-display text-xs text-accent tracking-wider">TRANSACTION SUMMARY</span>
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
                      </div>

                      {feeBreakdown && (
                        <div className="space-y-3 font-body text-sm">
                          <div className="flex justify-between items-center py-2">
                            <span className="text-muted-foreground">Original Amount:</span>
                            <span className="font-display text-lg text-foreground cyber-glow">
                              {formatFromMinorUnits(feeBreakdown.originalAmount)} {withdrawData.currency}
                            </span>
                          </div>
                          
                          <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />
                          
                          <div className="space-y-2 pl-2 border-l-2 border-secondary/30">
                            <div className="flex justify-between text-muted-foreground">
                              <span>Platform Fee (5%):</span>
                              <span className="text-secondary">
                                -{formatFromMinorUnits(feeBreakdown.platformFeeAmount)} {withdrawData.currency}
                              </span>
                            </div>
                            <div className="flex justify-between text-muted-foreground">
                              <span>Exchange Fee (2%):</span>
                              <span className="text-secondary">
                                -{formatFromMinorUnits(feeBreakdown.exchangeFeeAmount)} {withdrawData.currency}
                              </span>
                            </div>
                            <div className="flex justify-between text-muted-foreground">
                              <span>Conversion Fee (1%):</span>
                              <span className="text-secondary">
                                -{formatFromMinorUnits(feeBreakdown.conversionFeeAmount)} {withdrawData.currency}
                              </span>
                            </div>
                          </div>

                          <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />

                          <div className="flex justify-between items-center py-1">
                            <span className="font-display text-secondary">Total Fees:</span>
                            <span className="font-display text-base text-secondary cyber-glow-secondary">
                              -{formatFromMinorUnits(feeBreakdown.totalFees)} {withdrawData.currency}
                            </span>
                          </div>

                          <div className="h-px bg-gradient-to-r from-accent/50 via-primary/50 to-accent/50" />

                          <div className="flex justify-between items-center py-2 bg-accent/5 -mx-2 px-2 rounded cyber-border-accent">
                            <span className="font-display text-accent text-lg">Final Payout:</span>
                            <span className="font-display text-2xl text-accent cyber-glow animate-pulse">
                              {formatFromMinorUnits(feeBreakdown.netAmount)} {withdrawData.currency}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-2 p-3 cyber-border cyber-cut-corner-sm bg-accent/5">
                    <AlertCircle className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
                    <p className="text-xs font-body text-muted-foreground">
                      By confirming, you authorize this withdrawal. The transaction will be processed and cannot be reversed.
                    </p>
                  </div>
                </div>
                <DialogFooter className="gap-2">
                  <Button 
                    variant="outline" 
                    onClick={handleCancelConfirmation} 
                    disabled={confirmWithdrawalRequest.isPending}
                    className="cyber-cut-corner-sm font-display"
                  >
                    CANCEL
                  </Button>
                  <Button 
                    onClick={handleConfirmWithdrawal} 
                    disabled={confirmWithdrawalRequest.isPending}
                    className="cyber-cut-corner-sm font-display cyber-glow bg-gradient-to-r from-accent via-primary to-secondary hover:scale-105 transition-transform"
                  >
                    {confirmWithdrawalRequest.isPending ? (
                      <span className="flex items-center gap-2">
                        <div className="animate-spin h-4 w-4 border-2 border-background border-t-transparent rounded-full" />
                        CONFIRMING...
                      </span>
                    ) : (
                      'CONFIRM WITHDRAWAL'
                    )}
                  </Button>
                </DialogFooter>
              </>
            ) : (
              <div className="py-8 flex flex-col items-center justify-center space-y-6">
                <div className="relative">
                  <div className="absolute inset-0 animate-ping">
                    <div className="h-20 w-20 rounded-full bg-accent/20" />
                  </div>
                  <div className="relative">
                    <CheckCircle2 className="h-20 w-20 text-accent animate-pulse" />
                    <div className="absolute inset-0 cyber-glow rounded-full" />
                  </div>
                </div>
                <div className="text-center space-y-3">
                  <h3 className="font-display text-2xl text-accent cyber-glow">WITHDRAWAL CONFIRMED</h3>
                  <p className="font-body text-sm text-muted-foreground max-w-xs">
                    Your withdrawal has been confirmed and is now pending processing
                  </p>
                  <div className="pt-3">
                    <div className="inline-block px-6 py-3 cyber-border cyber-cut-corner bg-gradient-to-r from-accent/10 via-primary/10 to-secondary/10">
                      <p className="font-display text-lg text-accent">
                        {feeBreakdown && formatFromMinorUnits(feeBreakdown.netAmount)} {withdrawData.currency}
                      </p>
                      <p className="font-body text-xs text-muted-foreground mt-1">
                        Net payout amount
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <Button className="w-full font-display cyber-cut-corner-sm cyber-border-accent bg-accent/10 text-accent" variant="outline" disabled>
          <RefreshCw className="mr-2 h-4 w-4" />
          CONVERT CURRENCY
        </Button>

        <div className="pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground text-center font-body">
            <span className="text-primary">◆</span> All transactions require admin approval
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
