import { useEffect } from 'react';
import type { Profile } from '../backend';
import Header from '../components/Header';
import WalletOverview from '../components/user/WalletOverview';
import TransactionHistory from '../components/user/TransactionHistory';
import QuickActions from '../components/user/QuickActions';
import OnboardingHint from '../components/OnboardingHint';
import LoadingScreen from '../components/LoadingScreen';
import AffiliateEnrollments from '../components/user/AffiliateEnrollments';
import AffiliateAccounts from '../components/user/AffiliateAccounts';
import EnrollmentProgress from '../components/user/EnrollmentProgress';
import EarningsSync from '../components/user/EarningsSync';
import AutomationFeedback from '../components/user/AutomationFeedback';
import PendingWithdrawalRequests from '../components/user/PendingWithdrawalRequests';
import { useGetSelectedSector, useSimulateAffiliateEnrollment, useGetActiveAffiliateEnrollments } from '../hooks/useQueries';
import { AlertCircle, Sparkles, TrendingUp, DollarSign, Zap, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SectorCompetition } from '../backend';
import { toast } from 'sonner';

interface UserDashboardProps {
  userProfile: Profile | null | undefined;
  onNavigateToDiscovery?: () => void;
}

export default function UserDashboard({ userProfile, onNavigateToDiscovery }: UserDashboardProps) {
  const { data: selectedSector, isLoading: sectorLoading } = useGetSelectedSector();
  const { data: enrollments, isLoading: enrollmentsLoading } = useGetActiveAffiliateEnrollments();
  const simulateEnrollmentMutation = useSimulateAffiliateEnrollment();

  // Automatically trigger enrollment simulation when a sector is selected and no enrollments exist
  useEffect(() => {
    if (selectedSector && !enrollmentsLoading && (!enrollments || enrollments.length === 0) && !simulateEnrollmentMutation.isPending) {
      const triggerEnrollment = async () => {
        try {
          await simulateEnrollmentMutation.mutateAsync(selectedSector);
          toast.success('Affiliate enrollment simulation completed!');
        } catch (error) {
          console.error('Enrollment simulation error:', error);
          toast.error('Failed to simulate enrollment. Please try the recheck button.');
        }
      };
      triggerEnrollment();
    }
  }, [selectedSector, enrollments, enrollmentsLoading]);

  // Loading guard: show loading screen while profile is being fetched
  if (userProfile === undefined) {
    return <LoadingScreen />;
  }

  // Error guard: show friendly message if profile is null
  if (userProfile === null) {
    return (
      <div className="min-h-screen bg-background cyber-grid-bg cyber-scanlines flex items-center justify-center">
        <div className="text-center space-y-6 max-w-md mx-auto px-4">
          <div className="flex justify-center">
            <div className="w-20 h-20 cyber-cut-corner bg-destructive/20 flex items-center justify-center">
              <AlertCircle className="w-10 h-10 text-destructive" />
            </div>
          </div>
          <div className="space-y-3">
            <h1 className="text-2xl font-display text-foreground">
              PROFILE <span className="text-destructive text-shadow-glow">NOT FOUND</span>
            </h1>
            <p className="text-muted-foreground font-body">
              Your profile could not be loaded. Please try logging out and logging back in.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const getCompetitionColor = (competition: SectorCompetition) => {
    switch (competition) {
      case SectorCompetition.low:
        return 'text-green-400 border-green-400/30 bg-green-400/10';
      case SectorCompetition.medium:
        return 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10';
      case SectorCompetition.high:
        return 'text-red-400 border-red-400/30 bg-red-400/10';
      default:
        return 'text-muted-foreground border-muted/30 bg-muted/10';
    }
  };

  const getCompetitionLabel = (competition: SectorCompetition) => {
    switch (competition) {
      case SectorCompetition.low:
        return 'LOW';
      case SectorCompetition.medium:
        return 'MEDIUM';
      case SectorCompetition.high:
        return 'HIGH';
      default:
        return 'UNKNOWN';
    }
  };

  const isEnrollmentInProgress = simulateEnrollmentMutation.isPending;
  const hasEnrollments = enrollments && enrollments.length > 0;

  // Normal render with valid profile
  return (
    <div className="min-h-screen bg-background cyber-grid-bg cyber-scanlines">
      <Header userProfile={userProfile} />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 space-y-3">
          <div className="inline-block px-4 py-2 cyber-border cyber-cut-corner-sm bg-card/50 backdrop-blur-sm">
            <span className="text-sm font-display text-primary cyber-flicker">AUTOMATED WORKFLOW</span>
          </div>
          <h1 className="text-4xl font-display text-foreground">
            WELCOME, <span className="text-primary text-shadow-glow">{userProfile.username.toUpperCase()}</span>
          </h1>
          <p className="text-muted-foreground font-body">
            <span className="text-accent">◆</span> Manage your affiliate earnings and wallet
          </p>
        </div>

        {/* Enrollment Progress Indicator */}
        {isEnrollmentInProgress && (
          <div className="mb-6">
            <EnrollmentProgress />
          </div>
        )}

        {/* Selected Sector Summary */}
        {!sectorLoading && selectedSector && (
          <div className="mb-6">
            <Card className="cyber-border cyber-cut-corner bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 backdrop-blur-sm border-primary/50 cyber-glow">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 cyber-cut-corner-sm bg-primary/30 flex items-center justify-center cyber-glow flex-shrink-0">
                    <Zap className="w-6 h-6 text-primary cyber-pulse" />
                  </div>
                  <div className="flex-1 space-y-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-display text-xl text-foreground">
                          AUTOMATION <span className="text-primary">ACTIVE</span>
                        </h3>
                        <CheckCircle2 className="w-5 h-5 text-primary" />
                      </div>
                      <p className="text-sm text-muted-foreground font-body">
                        Your automated workflow is running for the {selectedSector.name} sector
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="cyber-border cyber-cut-corner-sm bg-card/50 p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 cyber-cut-corner-sm bg-primary/20 flex items-center justify-center">
                            <Sparkles className="w-4 h-4 text-primary" />
                          </div>
                          <p className="text-xs font-display text-muted-foreground">SECTOR</p>
                        </div>
                        <p className="text-lg font-display text-foreground">{selectedSector.name.toUpperCase()}</p>
                        <Badge
                          variant="outline"
                          className={`cyber-cut-corner-sm font-display text-xs mt-2 ${getCompetitionColor(
                            selectedSector.competition
                          )}`}
                        >
                          {getCompetitionLabel(selectedSector.competition)} COMPETITION
                        </Badge>
                      </div>

                      <div className="cyber-border cyber-cut-corner-sm bg-card/50 p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 cyber-cut-corner-sm bg-secondary/20 flex items-center justify-center">
                            <DollarSign className="w-4 h-4 text-secondary" />
                          </div>
                          <p className="text-xs font-display text-muted-foreground">PAYOUT RANGE</p>
                        </div>
                        <p className="text-lg font-body text-foreground">
                          ${Number(selectedSector.payoutRange.min)} - ${Number(selectedSector.payoutRange.max)}
                        </p>
                      </div>

                      <div className="cyber-border cyber-cut-corner-sm bg-card/50 p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 cyber-cut-corner-sm bg-accent/20 flex items-center justify-center">
                            <TrendingUp className="w-4 h-4 text-accent" />
                          </div>
                          <p className="text-xs font-display text-muted-foreground">RELIABILITY</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-accent to-primary transition-all duration-500"
                              style={{ width: `${Number(selectedSector.networkReliability)}%` }}
                            />
                          </div>
                          <span className="text-sm font-body text-foreground">
                            {Number(selectedSector.networkReliability)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Automation Feedback Panel - Positioned directly below Automation Active Panel */}
        {!sectorLoading && selectedSector && hasEnrollments && (
          <div className="mb-6">
            <AutomationFeedback />
          </div>
        )}

        {/* Discovery Prompt (only show if no sector selected) */}
        {!sectorLoading && !selectedSector && onNavigateToDiscovery && (
          <div className="mb-6">
            <div className="cyber-border cyber-cut-corner bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 backdrop-blur-sm border-primary/30 p-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 cyber-cut-corner-sm bg-primary/20 flex items-center justify-center cyber-glow">
                    <Sparkles className="w-6 h-6 text-primary cyber-pulse" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg text-foreground mb-1">
                      DISCOVER AFFILIATE SECTORS
                    </h3>
                    <p className="text-sm text-muted-foreground font-body">
                      Start your automation journey by discovering and selecting a profitable sector
                    </p>
                  </div>
                </div>
                <Button
                  onClick={onNavigateToDiscovery}
                  className="cyber-border cyber-cut-corner-sm bg-primary hover:bg-primary/90 text-primary-foreground font-display cyber-glow"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  START DISCOVERY
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="mb-6">
          <OnboardingHint />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <WalletOverview />
            {hasEnrollments && <EarningsSync />}
            {hasEnrollments && <AffiliateEnrollments />}
            {hasEnrollments && <AffiliateAccounts />}
            <PendingWithdrawalRequests />
            <TransactionHistory />
          </div>
          <div>
            <QuickActions />
          </div>
        </div>
      </main>
    </div>
  );
}
