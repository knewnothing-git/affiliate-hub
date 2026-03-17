import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Sector {
    name: string;
    networkReliability: bigint;
    payoutRange: PayoutRange;
    competition: SectorCompetition;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type Time = bigint;
export interface Profile {
    username: string;
    role: UserRole;
    walletAddress: string;
    avatarUrl?: string;
}
export interface Transaction {
    id: bigint;
    status: TransactionStatus;
    transactionType: TransactionType;
    user?: Principal;
    currency: string;
    timestamp: Time;
    amount: bigint;
}
export interface Request {
    id: bigint;
    status: WithdrawalStatus;
    confirmedAmount?: bigint;
    currency: string;
    timestamp: Time;
    amount: bigint;
    approvedAmount?: bigint;
}
export interface LastSyncData {
    timestamp: Time;
    networkName: string;
}
export interface Job {
    id: bigint;
    status: JobStatus;
    jobType: JobType;
    frequency: bigint;
    lastRun: Time;
}
export interface FeeConfig {
    fixedFee: bigint;
    lastUpdated: Time;
    feePercentage: bigint;
}
export interface AffiliateAccount {
    lastUpdated: Time;
    apiKey: string;
    connectionStatus: AffiliateAccountStatus;
    networkName: string;
    networkId: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export type IntegrationStatus = {
    __kind__: "pending";
    pending: null;
} | {
    __kind__: "error";
    error: string;
} | {
    __kind__: "disconnected";
    disconnected: null;
} | {
    __kind__: "connected";
    connected: null;
};
export interface PayoutRange {
    max: bigint;
    min: bigint;
}
export interface MockEarningsData {
    network: string;
    currency: string;
    timestamp: Time;
    amount: bigint;
}
export type EarningsSyncStatus = {
    __kind__: "upToDate";
    upToDate: null;
} | {
    __kind__: "error";
    error: string;
} | {
    __kind__: "syncing";
    syncing: null;
};
export interface WalletBalance {
    currency: string;
    amount: bigint;
    lastSync: Time;
}
export interface UserAutomationProgress {
    walletCreditState: AutomationProgressStatus;
    accountSyncState: AutomationProgressStatus;
    earningsSyncState: AutomationProgressStatus;
    enrollmentState: AutomationProgressStatus;
    lastSyncs: Array<LastSyncData>;
}
export type AffiliateAccountStatus = {
    __kind__: "error";
    error: string;
} | {
    __kind__: "disconnected";
    disconnected: null;
} | {
    __kind__: "connected";
    connected: null;
};
export interface WalletCreditEvent {
    currency: string;
    timestamp: Time;
    sourceNetwork: string;
    amount: bigint;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface FeeBreakdown {
    originalAmount: bigint;
    netAmount: bigint;
    platformFeeAmount: bigint;
    totalFees: bigint;
    exchangeFeeAmount: bigint;
    conversionFeeAmount: bigint;
}
export interface IntegrationConfig {
    status: IntegrationStatus;
    connectionHealth: ConnectionHealth;
    apiKey: Uint8Array;
    apiUrl: string;
    apiSecret: Uint8Array;
    networkName: string;
    lastSync: Time;
}
export interface AffiliateNetworkEnrollment {
    status: EnrollmentStatus;
    affiliateId: string;
    timestamp: Time;
    networkName: string;
}
export interface UserEarningsSyncState {
    status: EarningsSyncStatus;
    recentEarnings: Array<MockEarningsData>;
    lastSync: Time;
}
export enum AutomationProgressStatus {
    active = "active",
    idle = "idle",
    completed = "completed",
    error = "error",
    syncing = "syncing"
}
export enum ConnectionHealth {
    unhealthy = "unhealthy",
    healthy = "healthy",
    degraded = "degraded"
}
export enum EnrollmentStatus {
    pending = "pending",
    completed = "completed",
    failed = "failed"
}
export enum JobStatus {
    scheduled = "scheduled",
    completed = "completed",
    failed = "failed",
    running = "running"
}
export enum JobType {
    affiliateEarningsSync = "affiliateEarningsSync",
    walletBalanceUpdate = "walletBalanceUpdate",
    reportGeneration = "reportGeneration"
}
export enum SectorCompetition {
    low = "low",
    high = "high",
    medium = "medium"
}
export enum TransactionStatus {
    pending = "pending",
    underReview = "underReview",
    completed = "completed",
    failed = "failed"
}
export enum TransactionType {
    deposit = "deposit",
    withdrawal = "withdrawal",
    conversion = "conversion"
}
export enum UserRole {
    user = "user"
}
export enum UserRole__1 {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_pending_completed_approved_rejected {
    pending = "pending",
    completed = "completed",
    approved = "approved",
    rejected = "rejected"
}
export enum WithdrawalStatus {
    pending = "pending",
    completed = "completed",
    approved = "approved",
    rejected = "rejected",
    confirmed = "confirmed"
}
export interface backendInterface {
    addIntegration(networkName: string, config: IntegrationConfig): Promise<void>;
    addSector(newSector: Sector): Promise<void>;
    addTransaction(currency: string, amount: bigint, transactionType: TransactionType): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole__1): Promise<void>;
    bulkAddSectors(newSectors: Array<Sector>): Promise<void>;
    calculateWithdrawalFees(amount: bigint, _currency: string): Promise<FeeBreakdown>;
    clearSelectedSector(): Promise<void>;
    confirmWithdrawalRequest(requestId: bigint, calculatedAmount: bigint): Promise<{
        __kind__: "error";
        error: string;
    } | {
        __kind__: "success";
        success: Request;
    }>;
    createJob(jobType: JobType, frequency: bigint): Promise<void>;
    createMockAffiliateAccount(networkName: string): Promise<void>;
    createWithdrawalRequest(amount: bigint, currency: string): Promise<{
        __kind__: "error";
        error: string;
    } | {
        __kind__: "success";
        success: Request;
    }>;
    discoverAffiliateSectors(): Promise<Array<Sector>>;
    getActiveAffiliateEnrollments(): Promise<Array<AffiliateNetworkEnrollment>>;
    getAllAffiliateAccounts(): Promise<Array<[Principal, Array<AffiliateAccount>]>>;
    getAllAutomationProgress(): Promise<Array<[Principal, UserAutomationProgress]>>;
    getAllIntegrations(): Promise<Array<[string, IntegrationConfig]>>;
    getAllJobs(): Promise<Array<Job>>;
    getAllUserEnrollments(): Promise<Array<[Principal, Array<AffiliateNetworkEnrollment>]>>;
    getAllUserSectorSelections(): Promise<Array<[Principal, Sector]>>;
    getAllUserSectors(): Promise<Array<[Principal, Array<Sector>]>>;
    getAllWithdrawalRequests(): Promise<Array<[Principal, Array<Request>]>>;
    getCallerAffiliateAccounts(): Promise<Array<AffiliateAccount>>;
    getCallerSyncDetails(): Promise<UserEarningsSyncState | null>;
    getCallerSyncStatus(): Promise<EarningsSyncStatus>;
    getCallerUserProfile(): Promise<Profile | null>;
    getCallerUserRole(): Promise<UserRole__1>;
    getFeeConfig(): Promise<FeeConfig | null>;
    /**
     * / **Get Fee Inputs**
     * / Returns the current fee input values for `platformFee`, `exchangeFee`, and `conversionFee`.
     * / Users can view fee settings to understand withdrawal costs.
     * /
     * / # Return
     * / Tuple containing the fee values with guaranteed defaults (5, 2, 1).
     */
    getFeeInputs(): Promise<[bigint, bigint, bigint]>;
    getIntegration(networkName: string): Promise<IntegrationConfig | null>;
    getJob(jobId: bigint): Promise<Job | null>;
    getPendingTransactions(): Promise<Array<Transaction>>;
    getSectors(): Promise<Array<Sector>>;
    getSelectedSector(): Promise<Sector | null>;
    getSyncDetails(user: Principal): Promise<UserEarningsSyncState | null>;
    getSyncStatus(user: Principal): Promise<EarningsSyncStatus>;
    getSystemMetrics(): Promise<{
        integrationCount: bigint;
        jobCount: bigint;
        userCount: bigint;
        transactionCount: bigint;
    }>;
    getTransactions(user: Principal): Promise<Array<Transaction>>;
    getUserAutomationProgress(): Promise<UserAutomationProgress | null>;
    getUserProfile(user: Principal): Promise<Profile | null>;
    getUserSelectedSector(user: Principal): Promise<Sector | null>;
    getWalletBalances(user: Principal): Promise<Array<WalletBalance>>;
    getWalletCreditEvents(user: Principal): Promise<Array<WalletCreditEvent>>;
    getWithdrawalRequests(user: Principal): Promise<Array<Request>>;
    hasSelectedSector(): Promise<boolean>;
    initializeAccessControl(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    isSectorSelected(): Promise<boolean>;
    recheckAffiliateEnrollment(): Promise<Array<AffiliateNetworkEnrollment>>;
    registerUser(newUserProfile: Profile): Promise<void>;
    saveCallerUserProfile(profile: Profile): Promise<void>;
    selectSector(selectedSector: Sector): Promise<void>;
    setFeeConfig(feePercentage: bigint, fixedFee: bigint): Promise<void>;
    /**
     * / **Set Fee Inputs**
     * / Updates the fee input values for `platformFee`, `exchangeFee`, and `conversionFee`.
     * / Admin-only function to configure platform fees.
     * /
     * / # Parameters
     * / - `platformFee`: New platform fee value.
     * / - `exchangeFee`: New exchange fee value.
     * / - `conversionFee`: New conversion fee value.
     * /
     * / # Returns
     * / Updated tuple of fee values.
     */
    setFeeInputs(platformFee: bigint, exchangeFee: bigint, conversionFee: bigint): Promise<[bigint, bigint, bigint]>;
    simulateAffiliateEnrollment(selectedSector: Sector): Promise<Array<AffiliateNetworkEnrollment>>;
    simulateStatusChangeForAllAccounts(): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    triggerManualSync(): Promise<void>;
    updateAutomationProgress(enrollmentState: AutomationProgressStatus, accountSyncState: AutomationProgressStatus, earningsSyncState: AutomationProgressStatus, walletCreditState: AutomationProgressStatus): Promise<void>;
    updateCallerUserProfile(profile: Profile): Promise<void>;
    updateConnectionStatus(networkName: string, authToken: string, status: AffiliateAccountStatus): Promise<void>;
    updateIntegrationStatus(networkName: string, status: IntegrationStatus): Promise<void>;
    updateJobStatus(jobId: bigint, status: JobStatus): Promise<void>;
    updateTransactionStatus(transactionId: bigint, status: TransactionStatus): Promise<void>;
    updateUserSyncStates(enrollmentState: AutomationProgressStatus, accountSyncState: AutomationProgressStatus, earningsSyncState: AutomationProgressStatus, walletCreditState: AutomationProgressStatus): Promise<void>;
    updateWithdrawalStatus(user: Principal, requestId: bigint, status: Variant_pending_completed_approved_rejected): Promise<[Principal, bigint, Variant_pending_completed_approved_rejected]>;
}
