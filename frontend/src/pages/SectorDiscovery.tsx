import { useState } from 'react';
import { useDiscoverAffiliateSectors, useGetSectors, useSelectSector } from '../hooks/useQueries';
import { Sector, SectorCompetition } from '../backend';
import Header from '../components/Header';
import LoadingScreen from '../components/LoadingScreen';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Search,
  TrendingUp,
  DollarSign,
  Activity,
  CheckCircle2,
  Sparkles,
  AlertCircle,
  Zap,
} from 'lucide-react';
import type { Profile } from '../backend';
import { toast } from 'sonner';

interface SectorDiscoveryProps {
  userProfile: Profile;
  onComplete: () => void;
}

export default function SectorDiscovery({ userProfile, onComplete }: SectorDiscoveryProps) {
  const [selectedSector, setSelectedSector] = useState<Sector | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const { data: existingSectors, isLoading: sectorsLoading } = useGetSectors();
  const discoverMutation = useDiscoverAffiliateSectors();
  const selectSectorMutation = useSelectSector();

  const sectors = existingSectors || [];
  const isDiscovering = discoverMutation.isPending;
  const isSelecting = selectSectorMutation.isPending;

  const handleDiscover = async () => {
    try {
      await discoverMutation.mutateAsync();
      toast.success('Sectors discovered successfully!');
    } catch (error) {
      console.error('Discovery error:', error);
      toast.error('Failed to discover sectors. Please try again.');
    }
  };

  const handleSectorClick = (sector: Sector) => {
    setSelectedSector(sector);
    setShowConfirmDialog(true);
  };

  const handleConfirmSelection = async () => {
    if (!selectedSector) return;

    try {
      await selectSectorMutation.mutateAsync(selectedSector);
      toast.success(`${selectedSector.name} sector selected! Automation starting...`);
      setShowConfirmDialog(false);
      // Navigate to dashboard after successful selection
      setTimeout(() => {
        onComplete();
      }, 500);
    } catch (error) {
      console.error('Selection error:', error);
      toast.error('Failed to select sector. Please try again.');
    }
  };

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

  if (sectorsLoading) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen bg-background cyber-grid-bg cyber-scanlines">
      <Header userProfile={userProfile} />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 space-y-4">
          <div className="inline-block px-4 py-2 cyber-border cyber-cut-corner-sm bg-card/50 backdrop-blur-sm">
            <span className="text-sm font-display text-primary cyber-flicker">SMART DISCOVERY MODULE</span>
          </div>
          <h1 className="text-4xl font-display text-foreground">
            SECTOR <span className="text-primary text-shadow-glow">DISCOVERY</span>
          </h1>
          <p className="text-muted-foreground font-body max-w-2xl">
            <span className="text-accent">◆</span> Discover profitable affiliate sectors and select one to start automation
          </p>
        </div>

        {sectors.length === 0 ? (
          <Card className="cyber-border cyber-cut-corner bg-card/50 backdrop-blur-sm border-primary/30">
            <CardContent className="p-12 text-center space-y-6">
              <div className="flex justify-center">
                <div className="w-20 h-20 cyber-cut-corner bg-primary/20 flex items-center justify-center cyber-glow">
                  <Search className="w-10 h-10 text-primary cyber-pulse" />
                </div>
              </div>
              <div className="space-y-3">
                <h2 className="text-2xl font-display text-foreground">
                  NO SECTORS <span className="text-primary">DISCOVERED</span>
                </h2>
                <p className="text-muted-foreground font-body max-w-md mx-auto">
                  Start the discovery process to analyze available affiliate sectors and find the best opportunities for your automation workflow.
                </p>
              </div>
              <Button
                onClick={handleDiscover}
                disabled={isDiscovering}
                className="cyber-border cyber-cut-corner-sm bg-primary hover:bg-primary/90 text-primary-foreground font-display cyber-glow"
              >
                {isDiscovering ? (
                  <>
                    <Activity className="w-4 h-4 mr-2 animate-spin" />
                    SCANNING NETWORKS...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    START DISCOVERY
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 cyber-cut-corner-sm bg-primary/20 flex items-center justify-center cyber-glow">
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-display text-foreground">
                    {sectors.length} SECTORS DISCOVERED
                  </p>
                  <p className="text-xs text-muted-foreground font-body">
                    Click a sector to start automation
                  </p>
                </div>
              </div>
              <Button
                onClick={handleDiscover}
                disabled={isDiscovering}
                variant="outline"
                className="cyber-border cyber-cut-corner-sm font-display"
              >
                {isDiscovering ? (
                  <>
                    <Activity className="w-4 h-4 mr-2 animate-spin" />
                    REFRESHING...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 mr-2" />
                    REFRESH DISCOVERY
                  </>
                )}
              </Button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {sectors.map((sector) => (
                <Card
                  key={sector.name}
                  onClick={() => handleSectorClick(sector)}
                  className="cyber-border cyber-cut-corner cursor-pointer transition-all duration-300 hover:scale-105 bg-card/50 backdrop-blur-sm border-primary/30 hover:border-primary hover:cyber-glow"
                >
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <h3 className="text-xl font-display text-foreground">
                          {sector.name.toUpperCase()}
                        </h3>
                        <Badge
                          variant="outline"
                          className={`cyber-cut-corner-sm font-display text-xs ${getCompetitionColor(
                            sector.competition
                          )}`}
                        >
                          {getCompetitionLabel(sector.competition)} COMPETITION
                        </Badge>
                      </div>
                      <div className="w-8 h-8 cyber-cut-corner-sm bg-primary/20 flex items-center justify-center">
                        <Zap className="w-5 h-5 text-primary" />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 cyber-cut-corner-sm bg-secondary/20 flex items-center justify-center">
                          <DollarSign className="w-4 h-4 text-secondary" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-display text-muted-foreground">PAYOUT RANGE</p>
                          <p className="text-sm font-body text-foreground">
                            ${Number(sector.payoutRange.min)} - ${Number(sector.payoutRange.max)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 cyber-cut-corner-sm bg-accent/20 flex items-center justify-center">
                          <TrendingUp className="w-4 h-4 text-accent" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-display text-muted-foreground">RELIABILITY</p>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-accent to-primary transition-all duration-500"
                                style={{ width: `${Number(sector.networkReliability)}%` }}
                              />
                            </div>
                            <span className="text-sm font-body text-foreground">
                              {Number(sector.networkReliability)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="cyber-border cyber-cut-corner bg-card/50 backdrop-blur-sm border-accent/30">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 cyber-cut-corner-sm bg-accent/20 flex items-center justify-center flex-shrink-0">
                    <AlertCircle className="w-5 h-5 text-accent" />
                  </div>
                  <div className="flex-1 space-y-3">
                    <h3 className="font-display text-sm text-accent">NEXT STEPS</h3>
                    <p className="text-xs text-muted-foreground font-body leading-relaxed">
                      Select a sector that matches your interests to start automation. Your choice will configure your automated affiliate workflow and begin tracking earnings.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="cyber-border cyber-cut-corner bg-card/95 backdrop-blur-md border-primary/50">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl text-foreground flex items-center gap-3">
              <div className="w-10 h-10 cyber-cut-corner-sm bg-primary/20 flex items-center justify-center cyber-glow">
                <Zap className="w-6 h-6 text-primary cyber-pulse" />
              </div>
              CONFIRM SECTOR SELECTION
            </DialogTitle>
            <DialogDescription className="font-body text-muted-foreground pt-4">
              You are about to start automation for the following sector:
            </DialogDescription>
          </DialogHeader>

          {selectedSector && (
            <div className="py-6 space-y-4">
              <Card className="cyber-border cyber-cut-corner bg-primary/5 border-primary/30">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-display text-primary">
                      {selectedSector.name.toUpperCase()}
                    </h3>
                    <Badge
                      variant="outline"
                      className={`cyber-cut-corner-sm font-display ${getCompetitionColor(
                        selectedSector.competition
                      )}`}
                    >
                      {getCompetitionLabel(selectedSector.competition)} COMPETITION
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-xs font-display text-muted-foreground">PAYOUT RANGE</p>
                      <p className="text-lg font-body text-foreground">
                        ${Number(selectedSector.payoutRange.min)} - ${Number(selectedSector.payoutRange.max)}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-display text-muted-foreground">RELIABILITY</p>
                      <p className="text-lg font-body text-foreground">
                        {Number(selectedSector.networkReliability)}%
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="cyber-border cyber-cut-corner-sm bg-accent/10 border-accent/30 p-4">
                <div className="flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground font-body leading-relaxed">
                    Once confirmed, your automation workflow will be configured for this sector. You'll be able to track earnings and manage integrations from your dashboard.
                  </p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
              disabled={isSelecting}
              className="cyber-border cyber-cut-corner-sm font-display"
            >
              CANCEL
            </Button>
            <Button
              onClick={handleConfirmSelection}
              disabled={isSelecting}
              className="cyber-border cyber-cut-corner-sm bg-primary hover:bg-primary/90 text-primary-foreground font-display cyber-glow"
            >
              {isSelecting ? (
                <>
                  <Activity className="w-4 h-4 mr-2 animate-spin" />
                  ACTIVATING...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  CONFIRM & START
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
