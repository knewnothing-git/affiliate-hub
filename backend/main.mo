import Array "mo:core/Array";
import Blob "mo:core/Blob";
import Int "mo:core/Int";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Time "mo:core/Time";
import OutCall "http-outcalls/outcall";
import AccessControl "authorization/access-control";
import Migration "migration";

// Persisted contract state migration
(with migration = Migration.run)
actor {
  // =======================
  // ==== TYPE SYSTEM ======
  // =======================

  module AffiliateUserProfile {
    public type UserRole = { #user };
    public type Profile = {
      username : Text;
      role : UserRole;
      walletAddress : Text;
      avatarUrl : ?Text;
    };
  };

  module WithdrawalRequest {
    public type WithdrawalStatus = {
      #pending;
      #confirmed;
      #approved;
      #rejected;
      #completed;
    };
    public type Request = {
      id : Nat;
      amount : Int;
      currency : Text;
      status : WithdrawalStatus;
      timestamp : Time.Time;
      confirmedAmount : ?Int;
      approvedAmount : ?Int;
    };
  };

  type FeeConfig = {
    feePercentage : Nat;
    fixedFee : Int;
    lastUpdated : Time.Time;
  };

  module FeeSettings {
    public type FeeInput = {
      platformFee : Int;
      exchangeFee : Int;
      conversionFee : Int;
    };
  };

  type IntegrationConfig = {
    networkName : Text;
    apiUrl : Text;
    apiKey : Blob;
    apiSecret : Blob;
    status : IntegrationStatus;
    lastSync : Time.Time;
    connectionHealth : ConnectionHealth;
  };

  type IntegrationStatus = {
    #connected;
    #disconnected;
    #pending;
    #error : Text;
  };

  type ConnectionHealth = {
    #healthy;
    #degraded;
    #unhealthy;
  };

  type WalletBalance = {
    currency : Text;
    amount : Int;
    lastSync : Time.Time;
  };

  type Transaction = {
    id : Nat;
    user : ?Principal;
    currency : Text;
    amount : Int;
    timestamp : Time.Time;
    transactionType : TransactionType;
    status : TransactionStatus;
  };

  type TransactionType = {
    #deposit;
    #withdrawal;
    #conversion;
  };

  type TransactionStatus = {
    #pending;
    #completed;
    #failed;
    #underReview;
  };

  type Job = {
    id : Nat;
    jobType : JobType;
    frequency : Nat;
    lastRun : Time.Time;
    status : JobStatus;
  };

  type JobType = {
    #affiliateEarningsSync;
    #walletBalanceUpdate;
    #reportGeneration;
  };

  type JobStatus = {
    #scheduled;
    #running;
    #completed;
    #failed;
  };

  type SectorCompetition = {
    #low;
    #medium;
    #high;
  };

  type PayoutRange = {
    min : Int;
    max : Int;
  };

  type Sector = {
    name : Text;
    competition : SectorCompetition;
    payoutRange : PayoutRange;
    networkReliability : Nat;
  };

  type AffiliateNetworkEnrollment = {
    networkName : Text;
    status : EnrollmentStatus;
    affiliateId : Text;
    timestamp : Time.Time;
  };

  type EnrollmentStatus = {
    #pending;
    #completed;
    #failed;
  };

  type AffiliateAccount = {
    networkName : Text;
    apiKey : Text;
    networkId : Text;
    lastUpdated : Time.Time;
    connectionStatus : AffiliateAccountStatus;
  };

  type AffiliateAccountStatus = {
    #connected;
    #disconnected;
    #error : Text;
  };

  type EarningsSyncStatus = {
    #syncing;
    #upToDate;
    #error : Text;
  };

  type MockEarningsData = {
    amount : Int;
    currency : Text;
    network : Text;
    timestamp : Time.Time;
  };

  type UserEarningsSyncState = {
    status : EarningsSyncStatus;
    lastSync : Time.Time;
    recentEarnings : [MockEarningsData];
  };

  type WalletCreditEvent = {
    amount : Int;
    currency : Text;
    timestamp : Time.Time;
    sourceNetwork : Text;
  };

  type AutomationProgressStatus = {
    #active;
    #syncing;
    #completed;
    #error;
    #idle;
  };

  type LastSyncData = {
    networkName : Text;
    timestamp : Time.Time;
  };

  type UserAutomationProgress = {
    enrollmentState : AutomationProgressStatus;
    accountSyncState : AutomationProgressStatus;
    earningsSyncState : AutomationProgressStatus;
    walletCreditState : AutomationProgressStatus;
    lastSyncs : [LastSyncData];
  };

  public type FeeBreakdown = {
    platformFeeAmount : Int;
    exchangeFeeAmount : Int;
    conversionFeeAmount : Int;
    totalFees : Int;
    netAmount : Int;
    originalAmount : Int;
  };

  // =======================
  // ==== AUTH SYSTEM ======
  // =======================

  let accessControlState = AccessControl.initState();

  public shared ({ caller }) func initializeAccessControl() : async () {
    AccessControl.initialize(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  let userProfiles = Map.empty<Principal, AffiliateUserProfile.Profile>();
  let userAutomationProgress = Map.empty<Principal, UserAutomationProgress>();

  public shared ({ caller }) func registerUser(newUserProfile : AffiliateUserProfile.Profile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can register profiles");
    };

    let avatarUrls = [
      "https://www.avatar01.com",
      "https://www/avatar02.com",
      "https://www/avatar03.com",
      "https://www/avatar04.com",
      "https://www/avatar05.com",
      "https://www/avatar06.com",
      "https://www/avatar07.com",
      "https://www/avatar08.com",
      "https://www/avatar09.com",
      "https://www/avatar10.com",
      "https://www/avatar11.com",
      "https://www/avatar12.com",
      "https://www/avatar13.com",
      "https://www/avatar14.com",
      "https://www/avatar15.com",
      "https://www/avatar16.com",
    ];

    let usernameSize = newUserProfile.username.size();
    let avatarIndex = Int.abs(usernameSize - 1) % avatarUrls.size();
    let assignedAvatar = ?avatarUrls[avatarIndex];

    let updatedProfile = {
      username = newUserProfile.username;
      role = newUserProfile.role;
      walletAddress = newUserProfile.walletAddress;
      avatarUrl = assignedAvatar;
    };

    userProfiles.add(caller, updatedProfile);
    initializeUserAutomationProgress(caller);
  };

  public shared ({ caller }) func updateCallerUserProfile(profile : AffiliateUserProfile.Profile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update profiles");
    };

    switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("User profile does not exist") };
      case (?_) { userProfiles.add(caller, profile) };
    };
  };

  public query ({ caller }) func getCallerUserProfile() : async ?AffiliateUserProfile.Profile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : AffiliateUserProfile.Profile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?AffiliateUserProfile.Profile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  // ============================
  // ==== INTEGRATION ENGINE ====
  // ============================

  let integrations = Map.empty<Text, IntegrationConfig>();

  public query ({ caller }) func getIntegration(networkName : Text) : async ?IntegrationConfig {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view integrations");
    };
    integrations.get(networkName);
  };

  public shared ({ caller }) func addIntegration(networkName : Text, config : IntegrationConfig) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add integrations");
    };
    integrations.add(networkName, config);
  };

  public query ({ caller }) func getAllIntegrations() : async [(Text, IntegrationConfig)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view integrations");
    };
    integrations.toArray();
  };

  public shared ({ caller }) func updateIntegrationStatus(networkName : Text, status : IntegrationStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update integration status");
    };

    let updatedIntegration = switch (integrations.get(networkName)) {
      case (null) { Runtime.trap("Integration does not exist!") };
      case (?config) {
        {
          config with
          status
        };
      };
    };

    integrations.add(networkName, updatedIntegration);
  };

  // =====================
  // ==== WALLET INFRA ===
  // =====================

  let walletBalances = Map.empty<Principal, List.List<WalletBalance>>();
  let transactions = Map.empty<Nat, Transaction>();
  let creditEvents = Map.empty<Principal, List.List<WalletCreditEvent>>();

  let transactionIdCounterState = Map.empty<Text, Nat>();

  func getNextTransactionId(networkName : Text) : Nat {
    let current = switch (transactionIdCounterState.get(networkName)) {
      case (null) { 1 };
      case (?count) { count };
    };
    transactionIdCounterState.add(networkName, current + 1);
    current;
  };

  public query ({ caller }) func getWalletBalances(user : Principal) : async [WalletBalance] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view wallet balances");
    };
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own wallet balances");
    };

    switch (walletBalances.get(user)) {
      case (null) { [] };
      case (?balances) { balances.toArray() };
    };
  };

  public query ({ caller }) func getTransactions(user : Principal) : async [Transaction] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view transactions");
    };
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own transactions");
    };

    let transactionsForUser = List.empty<Transaction>();
    for ((_, tx) in transactions.entries()) {
      switch (tx.user) {
        case (?txUser) {
          if (txUser == user) {
            transactionsForUser.add(tx);
          };
        };
        case (null) { () };
      };
    };
    transactionsForUser.toArray();
  };

  public shared ({ caller }) func addTransaction(currency : Text, amount : Int, transactionType : TransactionType) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add transactions");
    };

    let transactionId = getNextTransactionId(currency);
    let transaction = {
      id = transactionId;
      user = ?caller;
      currency;
      amount;
      timestamp = Time.now();
      transactionType;
      status = #pending;
    };

    transactions.add(transactionId, transaction);

    let existingBalance = switch (walletBalances.get(caller)) {
      case (null) { List.empty<WalletBalance>() };
      case (?balance) { balance };
    };

    let newBalance = {
      currency;
      amount;
      lastSync = Time.now();
    };

    existingBalance.add(newBalance);
    walletBalances.add(caller, existingBalance);
  };

  public shared ({ caller }) func updateTransactionStatus(transactionId : Nat, status : TransactionStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update transaction status");
    };

    let updatedTransaction = switch (transactions.get(transactionId)) {
      case (null) { Runtime.trap("Transaction does not exist!") };
      case (?transaction) { { transaction with status } };
    };

    transactions.add(transactionId, updatedTransaction);
  };

  public query ({ caller }) func getWalletCreditEvents(user : Principal) : async [WalletCreditEvent] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view credit events");
    };
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own credit events");
    };

    switch (creditEvents.get(user)) {
      case (null) { [] };
      case (?events) { events.toArray() };
    };
  };

  // Helper function to get wallet balance for a specific currency
  func getWalletBalanceForCurrency(user : Principal, currency : Text) : Int {
    switch (walletBalances.get(user)) {
      case (null) { 0 };
      case (?balances) {
        var total : Int = 0;
        for (balance in balances.values()) {
          if (balance.currency == currency) {
            total += balance.amount;
          };
        };
        total;
      };
    };
  };

  // ========================
  // ==== FEE CONFIGURATION ===
  // ========================

  var globalFeeConfig : ?FeeConfig = null;

  var feeSettings : ?FeeSettings.FeeInput = ?{
    platformFee = 5;
    exchangeFee = 2;
    conversionFee = 1;
  };

  /// **Get Fee Inputs**
  /// Returns the current fee input values for `platformFee`, `exchangeFee`, and `conversionFee`.
  /// Users can view fee settings to understand withdrawal costs.
  ///
  /// # Return
  /// Tuple containing the fee values with guaranteed defaults (5, 2, 1).
  public query ({ caller }) func getFeeInputs() : async (Int, Int, Int) {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view fee inputs");
    };

    switch (feeSettings) {
      case (null) {
        // Auto-initialize with defaults if somehow null
        let defaults = {
          platformFee = 5;
          exchangeFee = 2;
          conversionFee = 1;
        };
        feeSettings := ?defaults;
        (5, 2, 1);
      };
      case (?settings) { (settings.platformFee, settings.exchangeFee, settings.conversionFee) };
    };
  };

  /// **Set Fee Inputs**
  /// Updates the fee input values for `platformFee`, `exchangeFee`, and `conversionFee`.
  /// Admin-only function to configure platform fees.
  ///
  /// # Parameters
  /// - `platformFee`: New platform fee value.
  /// - `exchangeFee`: New exchange fee value.
  /// - `conversionFee`: New conversion fee value.
  ///
  /// # Returns
  /// Updated tuple of fee values.
  public shared ({ caller }) func setFeeInputs(platformFee : Int, exchangeFee : Int, conversionFee : Int) : async (Int, Int, Int) {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set fee inputs");
    };

    let input : FeeSettings.FeeInput = {
      platformFee;
      exchangeFee;
      conversionFee;
    };
    feeSettings := ?input;
    (platformFee, exchangeFee, conversionFee);
  };

  public shared ({ caller }) func setFeeConfig(feePercentage : Nat, fixedFee : Int) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set fee configuration");
    };

    let feeConfig = {
      feePercentage;
      fixedFee;
      lastUpdated = Time.now();
    };

    globalFeeConfig := ?feeConfig;
  };

  public query ({ caller }) func getFeeConfig() : async ?FeeConfig {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view fee configuration");
    };
    globalFeeConfig;
  };

  // ====================
  // ==== JOB SCHEDULER ===
  // ====================

  var jobs = Map.empty<Nat, Job>();
  let jobIdCounterState = Map.empty<Text, Nat>();

  func getNextJobId(jobType : JobType) : Nat {
    let jobTypeText = switch (jobType) {
      case (#affiliateEarningsSync) { "affiliateEarningsSync" };
      case (#walletBalanceUpdate) { "walletBalanceUpdate" };
      case (#reportGeneration) { "reportGeneration" };
    };

    let current = switch (jobIdCounterState.get(jobTypeText)) {
      case (null) { 1 };
      case (?count) { count };
    };
    jobIdCounterState.add(jobTypeText, current + 1);
    current;
  };

  public shared ({ caller }) func createJob(jobType : JobType, frequency : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create jobs");
    };

    let jobId = getNextJobId(jobType);
    let job = {
      id = jobId;
      jobType;
      frequency;
      lastRun = 0;
      status = #scheduled;
    };

    jobs.add(jobId, job);
  };

  public query ({ caller }) func getJob(jobId : Nat) : async ?Job {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view jobs");
    };
    jobs.get(jobId);
  };

  public query ({ caller }) func getAllJobs() : async [Job] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view jobs");
    };

    let jobsList = List.empty<Job>();

    for ((_, job) in jobs.entries()) {
      jobsList.add(job);
    };

    jobsList.toArray();
  };

  public shared ({ caller }) func updateJobStatus(jobId : Nat, status : JobStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update job status");
    };

    let updatedJob = switch (jobs.get(jobId)) {
      case (null) { Runtime.trap("Job does not exist!") };
      case (?job) { { job with status } };
    };

    jobs.add(jobId, updatedJob);
  };

  // ===================================
  // ==== ADMIN PANEL & MONITORING =====
  // ===================================

  public query ({ caller }) func getSystemMetrics() : async {
    userCount : Nat;
    transactionCount : Nat;
    integrationCount : Nat;
    jobCount : Nat;
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view system metrics");
    };

    {
      userCount = userProfiles.size();
      transactionCount = transactions.size();
      integrationCount = integrations.size();
      jobCount = jobs.size();
    };
  };

  public query ({ caller }) func getPendingTransactions() : async [Transaction] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view pending transactions");
    };

    let pendingTransactionsList = List.empty<Transaction>();
    for ((_, tx) in transactions.entries()) {
      if (tx.status == #pending) {
        pendingTransactionsList.add(tx);
      };
    };

    pendingTransactionsList.toArray();
  };

  // =======================
  // ==== SECTOR MODULE ====
  // =======================

  let userSectors = Map.empty<Principal, [Sector]>();

  public query ({ caller }) func getSectors() : async [Sector] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view sectors");
    };

    switch (userSectors.get(caller)) {
      case (null) { [] };
      case (?sectors) { sectors };
    };
  };

  public shared ({ caller }) func addSector(newSector : Sector) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add sectors");
    };

    let currentSectors = switch (userSectors.get(caller)) {
      case (null) { [] };
      case (?sectors) { sectors };
    };

    userSectors.add(caller, currentSectors.concat([newSector]));
  };

  public shared ({ caller }) func bulkAddSectors(newSectors : [Sector]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add sectors");
    };

    let currentSectors = switch (userSectors.get(caller)) {
      case (null) { [] };
      case (?sectors) { sectors };
    };

    userSectors.add(caller, currentSectors.concat(newSectors));
  };

  public query ({ caller }) func getAllUserSectors() : async [(Principal, [Sector])] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all user sectors");
    };
    userSectors.toArray();
  };

  // ======================
  // ==== SMART DISCOVERY ====
  // ======================

  public shared ({ caller }) func discoverAffiliateSectors() : async [Sector] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform sector discovery");
    };

    let mockSectors = [
      {
        name = "Tech";
        competition = #high;
        payoutRange = { min = 50; max = 500 };
        networkReliability = 90;
      },
      {
        name = "Health";
        competition = #medium;
        payoutRange = { min = 30; max = 400 };
        networkReliability = 85;
      },
      {
        name = "Finance";
        competition = #high;
        payoutRange = { min = 70; max = 1000 };
        networkReliability = 92;
      },
      {
        name = "Gaming";
        competition = #low;
        payoutRange = { min = 20; max = 250 };
        networkReliability = 78;
      },
      {
        name = "Education";
        competition = #medium;
        payoutRange = { min = 40; max = 300 };
        networkReliability = 80;
      },
    ];

    userSectors.add(caller, mockSectors);
    mockSectors;
  };

  // ==========================
  // ==== SECTOR SELECTION ====
  // ==========================

  let userSectorSelections = Map.empty<Principal, Sector>();

  public shared ({ caller }) func selectSector(selectedSector : Sector) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can select a sector");
    };
    userSectorSelections.add(caller, selectedSector);
  };

  public query ({ caller }) func getSelectedSector() : async ?Sector {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get selected sector");
    };
    userSectorSelections.get(caller);
  };

  public shared ({ caller }) func clearSelectedSector() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can clear selected sector");
    };
    userSectorSelections.remove(caller);
  };

  public query ({ caller }) func hasSelectedSector() : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check sector selection status");
    };
    userSectorSelections.containsKey(caller);
  };

  public query ({ caller }) func isSectorSelected() : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check sector selection status");
    };
    userSectorSelections.containsKey(caller);
  };

  public query ({ caller }) func getUserSelectedSector(user : Principal) : async ?Sector {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own selected sector");
    };
    userSectorSelections.get(user);
  };

  public query ({ caller }) func getAllUserSectorSelections() : async [(Principal, Sector)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all user sector selections");
    };
    userSectorSelections.toArray();
  };

  // ==========================
  // ==== AFFILIATE ENROLLMENT SIMULATION ====
  // ==========================

  let userEnrollments = Map.empty<Principal, List.List<AffiliateNetworkEnrollment>>();

  public shared ({ caller }) func simulateAffiliateEnrollment(selectedSector : Sector) : async [AffiliateNetworkEnrollment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can enroll in affiliate networks");
    };

    let networks = [
      "Network A",
      "Network B",
      "Network C",
      "Network D",
    ];

    let enrollmentsList = List.empty<AffiliateNetworkEnrollment>();
    var affiliateIdCounter = 1;

    for (network in networks.values()) {
      let enrollment = {
        networkName = network;
        status = #completed;
        affiliateId = "AFF" # affiliateIdCounter.toText();
        timestamp = Time.now();
      };
      enrollmentsList.add(enrollment);
      affiliateIdCounter += 1;
    };

    userEnrollments.add(caller, enrollmentsList);

    enrollmentsList.toArray();
  };

  public query ({ caller }) func getActiveAffiliateEnrollments() : async [AffiliateNetworkEnrollment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view affiliate enrollments");
    };

    switch (userEnrollments.get(caller)) {
      case (null) { [] };
      case (?enrollments) { enrollments.toArray() };
    };
  };

  public shared ({ caller }) func recheckAffiliateEnrollment() : async [AffiliateNetworkEnrollment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can recheck affiliate enrollments");
    };

    let selectedSector = switch (userSectorSelections.get(caller)) {
      case (null) { Runtime.trap("No sector selected") };
      case (?sector) { sector };
    };

    await simulateAffiliateEnrollment(selectedSector);
  };

  public query ({ caller }) func getAllUserEnrollments() : async [(Principal, [AffiliateNetworkEnrollment])] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all user enrollments");
    };

    let allEnrollments = List.empty<(Principal, [AffiliateNetworkEnrollment])>();
    for ((user, enrollments) in userEnrollments.entries()) {
      allEnrollments.add((user, enrollments.toArray()));
    };

    allEnrollments.toArray();
  };

  // ==============================
  // ==== AFFILIATE ACCOUNT MANAGEMENT ====
  // ==============================

  var userAffiliateAccounts = Map.empty<Principal, List.List<AffiliateAccount>>();

  var validCredentials = Map.empty<Principal, List.List<(Text, Text)>>();

  public shared ({ caller }) func createMockAffiliateAccount(networkName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create affiliate accounts");
    };

    let apiKey = "APIKEY-" # Time.now().toText() # networkName;
    let networkId = "NET-" # Time.now().toText() # networkName;

    let accountList = switch (userAffiliateAccounts.get(caller)) {
      case (null) { List.empty<AffiliateAccount>() };
      case (?list) { list };
    };

    let credentialList = switch (validCredentials.get(caller)) {
      case (null) { List.empty<(Text, Text)>() };
      case (?list) { list };
    };

    let newAccount : AffiliateAccount = {
      networkName;
      apiKey;
      networkId;
      lastUpdated = Time.now();
      connectionStatus = #connected;
    };

    let newCredentials : (Text, Text) = (apiKey, networkId);

    accountList.add(newAccount);
    credentialList.add(newCredentials);

    userAffiliateAccounts.add(caller, accountList);
    validCredentials.add(caller, credentialList);
  };

  public shared ({ caller }) func updateConnectionStatus(networkName : Text, authToken : Text, status : AffiliateAccountStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update connection status");
    };

    switch (userAffiliateAccounts.get(caller)) {
      case (null) {
        Runtime.trap("No accounts found for user: " # caller.toText());
      };
      case (?accounts) {
        let credentialList = switch (validCredentials.get(caller)) {
          case (null) { List.empty<(Text, Text)>() };
          case (?list) { list };
        };

        var validToken = false;
        for ((apiKey, networkId) in credentialList.values()) {
          if (apiKey == authToken or networkId == authToken) {
            validToken := true;
          };
        };

        if (not validToken) {
          Runtime.trap("Account with matching credentials not found!");
        };

        let updatedAccounts = accounts.map<AffiliateAccount, AffiliateAccount>(
          func(account) {
            if (account.networkName != networkName) {
              account;
            } else {
              {
                account with
                connectionStatus = status : AffiliateAccountStatus
              };
            };
          }
        );

        userAffiliateAccounts.add(caller, updatedAccounts);
      };
    };
  };

  public query ({ caller }) func getCallerAffiliateAccounts() : async [AffiliateAccount] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view affiliate accounts");
    };

    switch (userAffiliateAccounts.get(caller)) {
      case (null) { [] };
      case (?accounts) { accounts.toArray() };
    };
  };

  public shared ({ caller }) func simulateStatusChangeForAllAccounts() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can simulate status changes");
    };

    switch (userAffiliateAccounts.get(caller)) {
      case (null) {
        Runtime.trap("No accounts found for user: " # caller.toText());
      };
      case (?accounts) {
        let updatedAccounts = accounts.map<AffiliateAccount, AffiliateAccount>(
          func(account) {
            let newStatus = switch (account.connectionStatus) {
              case (#connected) { #disconnected };
              case (#disconnected) { #connected };
              case (#error(msg)) { #connected };
            };
            { account with connectionStatus = newStatus };
          }
        );

        userAffiliateAccounts.add(caller, updatedAccounts);
      };
    };
  };

  public query ({ caller }) func getAllAffiliateAccounts() : async [(Principal, [AffiliateAccount])] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all affiliate accounts");
    };

    let accountsList = List.empty<(Principal, [AffiliateAccount])>();
    for ((user, accounts) in userAffiliateAccounts.entries()) {
      accountsList.add((user, accounts.toArray()));
    };
    accountsList.toArray();
  };

  // ==========================
  // ==== EARNINGS SYNC MODULE ====
  // ==========================

  var userEarningsSyncState = Map.empty<Principal, UserEarningsSyncState>();

  let syncIntervalMinutes = 10;

  public shared ({ caller }) func triggerManualSync() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can trigger earnings sync");
    };

    await performSyncProcess(caller);
  };

  public query ({ caller }) func getCallerSyncStatus() : async EarningsSyncStatus {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view sync status");
    };

    switch (userEarningsSyncState.get(caller)) {
      case (null) { #error("No sync state found") };
      case (?state) { state.status };
    };
  };

  public query ({ caller }) func getCallerSyncDetails() : async ?UserEarningsSyncState {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view sync details");
    };
    userEarningsSyncState.get(caller);
  };

  public query ({ caller }) func getSyncStatus(user : Principal) : async EarningsSyncStatus {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own sync status");
    };

    switch (userEarningsSyncState.get(user)) {
      case (null) { #error("No sync state found") };
      case (?state) { state.status };
    };
  };

  public query ({ caller }) func getSyncDetails(user : Principal) : async ?UserEarningsSyncState {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own sync details");
    };
    userEarningsSyncState.get(user);
  };

  func performSyncProcess(user : Principal) : async () {
    let currentState = switch (userEarningsSyncState.get(user)) {
      case (null) {
        {
          status = #syncing;
          lastSync = Time.now();
          recentEarnings = [];
        };
      };
      case (?state) {
        {
          state with
          status = #syncing;
          lastSync = Time.now();
        };
      };
    };

    userEarningsSyncState.add(user, currentState);

    let newEarnings = generateMockEarnings(user);

    let updatedState = {
      status = #upToDate;
      lastSync = Time.now();
      recentEarnings = newEarnings.concat(currentState.recentEarnings);
    };

    userEarningsSyncState.add(user, updatedState);

    updateUserWalletBalances(user, newEarnings);
    recordWalletCreditEvents(user, newEarnings);
  };

  func updateUserWalletBalances(user : Principal, earnings : [MockEarningsData]) {
    let existingBalances = switch (walletBalances.get(user)) {
      case (null) { List.empty<WalletBalance>() };
      case (?balances) { balances };
    };

    for (earning in earnings.values()) {
      let balance = {
        currency = earning.currency;
        amount = earning.amount;
        lastSync = Time.now();
      };
      existingBalances.add(balance);
    };

    walletBalances.add(user, existingBalances);
  };

  func recordWalletCreditEvents(user : Principal, earnings : [MockEarningsData]) {
    let existingEvents = switch (creditEvents.get(user)) {
      case (null) { List.empty<WalletCreditEvent>() };
      case (?events) { events };
    };

    for (earning in earnings.values()) {
      let event = {
        amount = earning.amount;
        currency = earning.currency;
        timestamp = Time.now();
        sourceNetwork = earning.network;
      };
      existingEvents.add(event);
    };

    creditEvents.add(user, existingEvents);
  };

  func generateMockEarnings(user : Principal) : [MockEarningsData] {
    [
      {
        amount = 120;
        currency = "USD";
        network = "NetworkA";
        timestamp = Time.now();
      },
      {
        amount = 80;
        currency = "EUR";
        network = "NetworkB";
        timestamp = Time.now();
      },
    ];
  };

  // ===========================
  // ==== AUTOMATION FEEDBACK ====
  // ===========================

  public query ({ caller }) func getUserAutomationProgress() : async ?UserAutomationProgress {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view automation progress");
    };
    userAutomationProgress.get(caller);
  };

  public query ({ caller }) func getAllAutomationProgress() : async [(Principal, UserAutomationProgress)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all automation progress data");
    };
    userAutomationProgress.toArray();
  };

  public shared ({ caller }) func updateAutomationProgress(enrollmentState : AutomationProgressStatus, accountSyncState : AutomationProgressStatus, earningsSyncState : AutomationProgressStatus, walletCreditState : AutomationProgressStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update automation progress");
    };

    let progress = {
      enrollmentState;
      accountSyncState;
      earningsSyncState;
      walletCreditState;
      lastSyncs = [];
    };

    userAutomationProgress.add(caller, progress);
  };

  public shared ({ caller }) func updateUserSyncStates(enrollmentState : AutomationProgressStatus, accountSyncState : AutomationProgressStatus, earningsSyncState : AutomationProgressStatus, walletCreditState : AutomationProgressStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update sync statuses");
    };

    let progress = {
      enrollmentState;
      accountSyncState;
      earningsSyncState;
      walletCreditState;
      lastSyncs = [];
    };

    userAutomationProgress.add(caller, progress);
  };

  func initializeUserAutomationProgress(user : Principal) {
    let defaultProgress = {
      enrollmentState = #idle;
      accountSyncState = #idle;
      earningsSyncState = #idle;
      walletCreditState = #idle;
      lastSyncs = [];
    };
    userAutomationProgress.add(user, defaultProgress);
  };

  // ===========================
  // ==== WITHDRAWAL REQUESTS ===
  // ===========================

  // Internal helper function - no authorization needed as it's not public
  func getAndValidateFeeSettings() : FeeSettings.FeeInput {
    switch (feeSettings) {
      case (null) {
        let defaults = {
          platformFee = 5;
          exchangeFee = 2;
          conversionFee = 1;
        };
        feeSettings := ?defaults;
        defaults;
      };
      case (?settings) { settings };
    };
  };

  let withdrawalRequests = Map.empty<Principal, Map.Map<Nat, WithdrawalRequest.Request>>();
  let withdrawalIdCounterState = Map.empty<Principal, Nat>();

  func getNextWithdrawalId(user : Principal) : Nat {
    let current = switch (withdrawalIdCounterState.get(user)) {
      case (null) { 1 };
      case (?count) { count };
    };
    withdrawalIdCounterState.add(user, current + 1);
    current;
  };

  func getOrCreateUserRequests(user : Principal) : Map.Map<Nat, WithdrawalRequest.Request> {
    switch (withdrawalRequests.get(user)) {
      case (null) { Map.empty<Nat, WithdrawalRequest.Request>() };
      case (?requests) { requests };
    };
  };

  public shared ({ caller }) func createWithdrawalRequest(amount : Int, currency : Text) : async { #success : WithdrawalRequest.Request; #error : Text } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create withdrawal requests");
    };

    if (amount <= 0) {
      return #error("Invalid withdrawal amount");
    };

    // Validate wallet balance
    let availableBalance = getWalletBalanceForCurrency(caller, currency);
    if (amount > availableBalance) {
      return #error("Insufficient balance: requested " # amount.toText() # " but only " # availableBalance.toText() # " available");
    };

    let userRequests = getOrCreateUserRequests(caller);

    let withdrawalId = getNextWithdrawalId(caller);

    let request : WithdrawalRequest.Request = {
      id = withdrawalId;
      amount;
      currency;
      status = #pending;
      timestamp = Time.now();
      confirmedAmount = null;
      approvedAmount = null;
    };

    userRequests.add(withdrawalId, request);
    withdrawalRequests.add(caller, userRequests);

    #success(request);
  };

  public query ({ caller }) func calculateWithdrawalFees(amount : Int, _currency : Text) : async FeeBreakdown {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can calculate withdrawal fees");
    };

    if (amount <= 0) { Runtime.trap("Amount must be positive!") };

    let settings = getAndValidateFeeSettings();

    let platformFeeAmount = (amount * settings.platformFee) / 100;
    let exchangeFeeAmount = (amount * settings.exchangeFee) / 100;
    let conversionFeeAmount = (amount * settings.conversionFee) / 100;

    let totalFees = platformFeeAmount + exchangeFeeAmount + conversionFeeAmount;
    let netAmount = amount - totalFees;

    {
      platformFeeAmount;
      exchangeFeeAmount;
      conversionFeeAmount;
      totalFees;
      netAmount;
      originalAmount = amount;
    };
  };

  public shared ({ caller }) func confirmWithdrawalRequest(requestId : Nat, calculatedAmount : Int) : async { #success : WithdrawalRequest.Request; #error : Text } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can confirm withdrawals");
    };

    let userRequests = switch (withdrawalRequests.get(caller)) {
      case (null) { Runtime.trap("No withdrawal requests found for user") };
      case (?requests) { requests };
    };

    let existing = switch (userRequests.get(requestId)) {
      case (null) { Runtime.trap("Withdrawal request not found") };
      case (?request) { request };
    };

    if (getWalletBalanceForCurrency(caller, existing.currency) < existing.amount) {
      return #error("Withdrawal amount " # existing.amount.toText() # " exceeds available balance " # getWalletBalanceForCurrency(caller, existing.currency).toText());
    };

    let updated = {
      existing with
      status = #confirmed;
      confirmedAmount = ?calculatedAmount;
    };
    userRequests.add(requestId, updated);
    withdrawalRequests.add(caller, userRequests);

    #success(updated);
  };

  public query ({ caller }) func getWithdrawalRequests(user : Principal) : async [WithdrawalRequest.Request] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view withdrawal requests");
    };
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own withdrawal requests");
    };

    switch (withdrawalRequests.get(user)) {
      case (null) { [] };
      case (?requests) { requests.values().toArray() };
    };
  };

  // Handles post-approval finalization,
  // this means we can update the status AND apply the original amount with realistic balance impact
  func completeWithdrawal(user : Principal, requestId : Nat) : async { #success : WithdrawalRequest.Request; #error : Text } {
    let userRequests = switch (withdrawalRequests.get(user)) {
      case (null) { Runtime.trap("Withdrawal does not exist in contract state. Should not happen.") };
      case (?requests) { requests };
    };

    let existing = switch (userRequests.get(requestId)) {
      case (null) { Runtime.trap("Withdrawal does not exist in contract state. Should not happen.") };
      case (?request) { request };
    };

    if (getWalletBalanceForCurrency(user, existing.currency) < existing.amount) {
      return #error("Insufficient balance for withdrawal lifecyle event handling. Should not happen.");
    };

    let completed = {
      existing with status = #completed;
    };

    userRequests.add(requestId, completed);

    let existingBalance = switch (walletBalances.get(user)) {
      case (null) { List.empty<WalletBalance>() };
      case (?balances) { balances };
    };

    let updatedBalances = existingBalance.map<WalletBalance, WalletBalance>(
      func(balance) {
        if (balance.currency == existing.currency) {
          { balance with amount = balance.amount - existing.amount };
        } else {
          balance;
        };
      }
    );

    walletBalances.add(user, updatedBalances);

    let transactionId = getNextTransactionId(existing.currency);
    let transaction = {
      id = transactionId;
      user = ?user;
      currency = existing.currency;
      amount = -existing.amount;
      timestamp = Time.now();
      transactionType = #withdrawal;
      status = #completed;
    };

    transactions.add(transactionId, transaction);

    #success(completed);
  };

  public query ({ caller }) func getAllWithdrawalRequests() : async [(Principal, [WithdrawalRequest.Request])] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all withdrawal requests");
    };

    if (withdrawalRequests.isEmpty()) {
      return [];
    };

    let results = List.empty<(Principal, [WithdrawalRequest.Request])>();
    for ((user, requests) in withdrawalRequests.entries()) {
      results.add((user, requests.values().toArray()));
    };
    results.toArray();
  };

  public shared ({ caller }) func updateWithdrawalStatus(
    user : Principal,
    requestId : Nat,
    status : {
      #pending;
      #approved;
      #rejected;
      #completed;
    },
  ) : async (Principal, Nat, {
                  #pending;
                  #approved;
                  #rejected;
                  #completed;
                }) {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update withdrawal status");
    };

    let userRequests = switch (withdrawalRequests.get(user)) {
      case (null) { Runtime.trap("User has no withdrawal requests") };
      case (?requests) { requests };
    };

    let updatedRequests = userRequests.map<Nat, WithdrawalRequest.Request, WithdrawalRequest.Request>(
      func(_id, request) {
        if (request.id == requestId) {
          { request with status };
        } else {
          request;
        };
      }
    );
    withdrawalRequests.add(user, updatedRequests);

    (user, requestId, status);
  };

  // =====================
  // ==== HTTP OUTCALL ===
  // =====================

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  func makeGetOutcall(url : Text) : async Text {
    await OutCall.httpGetRequest(url, [], transform);
  };

  func makePostOutcall(url : Text, body : Text, headers : [OutCall.Header]) : async Text {
    await OutCall.httpPostRequest(url, headers, body, transform);
  };
};
