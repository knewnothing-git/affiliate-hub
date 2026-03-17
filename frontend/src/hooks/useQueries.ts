import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import type {
  Profile,
  WalletBalance,
  Transaction,
  IntegrationConfig,
  Job,
  FeeConfig,
  TransactionType,
  TransactionStatus,
  JobType,
  JobStatus,
  IntegrationStatus,
  UserRole,
  Sector,
  AffiliateNetworkEnrollment,
  AffiliateAccount,
  AffiliateAccountStatus,
  EarningsSyncStatus,
  UserEarningsSyncState,
  WalletCreditEvent,
  UserAutomationProgress,
  AutomationProgressStatus,
  Request,
  FeeBreakdown,
  Variant_pending_completed_approved_rejected,
} from '../backend';
import { Principal } from '@icp-sdk/core/principal';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<Profile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: Profile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Wallet Queries
export function useGetWalletBalances() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<WalletBalance[]>({
    queryKey: ['walletBalances', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return [];
      return actor.getWalletBalances(identity.getPrincipal());
    },
    enabled: !!actor && !isFetching && !!identity,
    refetchInterval: 5000, // Poll every 5 seconds for real-time updates
  });
}

export function useGetWalletCreditEvents() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<WalletCreditEvent[]>({
    queryKey: ['walletCreditEvents', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return [];
      return actor.getWalletCreditEvents(identity.getPrincipal());
    },
    enabled: !!actor && !isFetching && !!identity,
    refetchInterval: 5000, // Poll every 5 seconds for real-time updates
  });
}

export function useGetTransactions() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<Transaction[]>({
    queryKey: ['transactions', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return [];
      return actor.getTransactions(identity.getPrincipal());
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useAddTransaction() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      currency,
      amount,
      transactionType,
    }: {
      currency: string;
      amount: bigint;
      transactionType: TransactionType;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addTransaction(currency, amount, transactionType);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['walletBalances'] });
    },
  });
}

// Withdrawal Request Queries
export function useCreateWithdrawalRequest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ amount, currency }: { amount: bigint; currency: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createWithdrawalRequest(amount, currency);
    },
    onSuccess: (result) => {
      if (result.__kind__ === 'success') {
        queryClient.invalidateQueries({ queryKey: ['withdrawalRequests'] });
      }
    },
  });
}

export function useConfirmWithdrawalRequest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ requestId, calculatedAmount }: { requestId: bigint; calculatedAmount: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.confirmWithdrawalRequest(requestId, calculatedAmount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['withdrawalRequests'] });
      queryClient.invalidateQueries({ queryKey: ['walletBalances'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
}

export function useGetWithdrawalRequests() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<Request[]>({
    queryKey: ['withdrawalRequests', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return [];
      return actor.getWithdrawalRequests(identity.getPrincipal());
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useUpdateWithdrawalStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const { identity } = useInternetIdentity();

  return useMutation({
    mutationFn: async ({
      requestId,
      status,
    }: {
      requestId: bigint;
      status: Variant_pending_completed_approved_rejected;
    }) => {
      if (!actor) throw new Error('Actor not available');
      if (!identity) throw new Error('User not authenticated');
      return actor.updateWithdrawalStatus(identity.getPrincipal(), requestId, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['withdrawalRequests'] });
    },
  });
}

// Fee Calculation Query
export function useCalculateWithdrawalFees(amount: bigint, currency: string) {
  const { actor, isFetching } = useActor();

  return useQuery<FeeBreakdown | null>({
    queryKey: ['withdrawalFees', amount.toString(), currency],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      if (amount <= 0n) return null;
      try {
        return await actor.calculateWithdrawalFees(amount, currency);
      } catch (error) {
        console.error('Fee calculation error:', error);
        return null;
      }
    },
    enabled: !!actor && !isFetching && amount > 0n,
    retry: false,
  });
}

// Admin Queries (backend operations only, not exposed in UI)
export function useGetSystemMetrics() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['systemMetrics'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getSystemMetrics();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetPendingTransactions() {
  const { actor, isFetching } = useActor();

  return useQuery<Transaction[]>({
    queryKey: ['pendingTransactions'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getPendingTransactions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateTransactionStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      transactionId,
      status,
    }: {
      transactionId: bigint;
      status: TransactionStatus;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateTransactionStatus(transactionId, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingTransactions'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
}

// Integration Queries
export function useGetAllIntegrations() {
  const { actor, isFetching } = useActor();

  return useQuery<[string, IntegrationConfig][]>({
    queryKey: ['integrations'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAllIntegrations();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddIntegration() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      networkName,
      config,
    }: {
      networkName: string;
      config: IntegrationConfig;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addIntegration(networkName, config);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
    },
  });
}

export function useUpdateIntegrationStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      networkName,
      status,
    }: {
      networkName: string;
      status: IntegrationStatus;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateIntegrationStatus(networkName, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
    },
  });
}

// Job Queries
export function useGetAllJobs() {
  const { actor, isFetching } = useActor();

  return useQuery<Job[]>({
    queryKey: ['jobs'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAllJobs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateJob() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ jobType, frequency }: { jobType: JobType; frequency: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createJob(jobType, frequency);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}

export function useUpdateJobStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ jobId, status }: { jobId: bigint; status: JobStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateJobStatus(jobId, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}

// Fee Config Queries
export function useGetFeeConfig() {
  const { actor, isFetching } = useActor();

  return useQuery<FeeConfig | null>({
    queryKey: ['feeConfig'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getFeeConfig();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetFeeConfig() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      feePercentage,
      fixedFee,
    }: {
      feePercentage: bigint;
      fixedFee: bigint;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setFeeConfig(feePercentage, fixedFee);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feeConfig'] });
    },
  });
}

// Fee Input Configuration Queries
export function useGetFeeInputs() {
  const { actor, isFetching } = useActor();

  return useQuery<[bigint, bigint, bigint]>({
    queryKey: ['feeInputs'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getFeeInputs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetFeeInputs() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      platformFee,
      exchangeFee,
      conversionFee,
    }: {
      platformFee: bigint;
      exchangeFee: bigint;
      conversionFee: bigint;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setFeeInputs(platformFee, exchangeFee, conversionFee);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feeInputs'] });
    },
  });
}

// Sector Discovery Queries
export function useDiscoverAffiliateSectors() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.discoverAffiliateSectors();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sectors'] });
    },
  });
}

export function useGetSectors() {
  const { actor, isFetching } = useActor();

  return useQuery<Sector[]>({
    queryKey: ['sectors'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getSectors();
    },
    enabled: !!actor && !isFetching,
  });
}

// Sector Selection Queries
export function useSelectSector() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (selectedSector: Sector) => {
      if (!actor) throw new Error('Actor not available');
      return actor.selectSector(selectedSector);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['selectedSector'] });
    },
  });
}

export function useGetSelectedSector() {
  const { actor, isFetching } = useActor();

  return useQuery<Sector | null>({
    queryKey: ['selectedSector'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getSelectedSector();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useClearSelectedSector() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.clearSelectedSector();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['selectedSector'] });
    },
  });
}

// Affiliate Enrollment Queries
export function useSimulateAffiliateEnrollment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (selectedSector: Sector) => {
      if (!actor) throw new Error('Actor not available');
      return actor.simulateAffiliateEnrollment(selectedSector);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['affiliateEnrollments'] });
      queryClient.invalidateQueries({ queryKey: ['affiliateAccounts'] });
      queryClient.invalidateQueries({ queryKey: ['automationProgress'] });
    },
  });
}

export function useGetActiveAffiliateEnrollments() {
  const { actor, isFetching } = useActor();

  return useQuery<AffiliateNetworkEnrollment[]>({
    queryKey: ['affiliateEnrollments'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getActiveAffiliateEnrollments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRecheckAffiliateEnrollment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.recheckAffiliateEnrollment();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['affiliateEnrollments'] });
      queryClient.invalidateQueries({ queryKey: ['affiliateAccounts'] });
      queryClient.invalidateQueries({ queryKey: ['automationProgress'] });
    },
  });
}

// Affiliate Account Management Queries
export function useGetCallerAffiliateAccounts() {
  const { actor, isFetching } = useActor();

  return useQuery<AffiliateAccount[]>({
    queryKey: ['affiliateAccounts'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerAffiliateAccounts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateMockAffiliateAccount() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (networkName: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createMockAffiliateAccount(networkName);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['affiliateAccounts'] });
      queryClient.invalidateQueries({ queryKey: ['automationProgress'] });
    },
  });
}

export function useUpdateConnectionStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      networkName,
      authToken,
      status,
    }: {
      networkName: string;
      authToken: string;
      status: AffiliateAccountStatus;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateConnectionStatus(networkName, authToken, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['affiliateAccounts'] });
      queryClient.invalidateQueries({ queryKey: ['automationProgress'] });
    },
  });
}

export function useSimulateStatusChangeForAllAccounts() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.simulateStatusChangeForAllAccounts();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['affiliateAccounts'] });
      queryClient.invalidateQueries({ queryKey: ['automationProgress'] });
    },
  });
}

// Earnings Synchronization Queries
export function useGetCallerSyncStatus() {
  const { actor, isFetching } = useActor();

  return useQuery<EarningsSyncStatus>({
    queryKey: ['earningsSyncStatus'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerSyncStatus();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 5000, // Poll every 5 seconds for real-time updates
  });
}

export function useGetCallerSyncDetails() {
  const { actor, isFetching } = useActor();

  return useQuery<UserEarningsSyncState | null>({
    queryKey: ['earningsSyncDetails'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerSyncDetails();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 5000, // Poll every 5 seconds for real-time updates
  });
}

export function useTriggerManualSync() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.triggerManualSync();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['earningsSyncStatus'] });
      queryClient.invalidateQueries({ queryKey: ['earningsSyncDetails'] });
      queryClient.invalidateQueries({ queryKey: ['walletBalances'] });
      queryClient.invalidateQueries({ queryKey: ['walletCreditEvents'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['automationProgress'] });
    },
  });
}

// Automation Progress Queries
export function useGetUserAutomationProgress() {
  const { actor, isFetching } = useActor();

  return useQuery<UserAutomationProgress | null>({
    queryKey: ['automationProgress'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getUserAutomationProgress();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 5000, // Poll every 5 seconds for real-time updates
  });
}

export function useUpdateAutomationProgress() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      enrollmentState,
      accountSyncState,
      earningsSyncState,
      walletCreditState,
    }: {
      enrollmentState: AutomationProgressStatus;
      accountSyncState: AutomationProgressStatus;
      earningsSyncState: AutomationProgressStatus;
      walletCreditState: AutomationProgressStatus;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateAutomationProgress(
        enrollmentState,
        accountSyncState,
        earningsSyncState,
        walletCreditState
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['automationProgress'] });
    },
  });
}
