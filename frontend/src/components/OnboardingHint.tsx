import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2, Circle } from 'lucide-react';

export default function OnboardingHint() {
  return (
    <Card className="cyber-border cyber-cut-corner bg-card/50 backdrop-blur-sm border-accent/30">
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 cyber-cut-corner-sm bg-accent/20 flex items-center justify-center">
              <span className="text-accent font-display text-lg">◆</span>
            </div>
            <h3 className="font-display text-sm text-accent">WORKFLOW GUIDE</h3>
          </div>

          <div className="space-y-3 pl-2">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-display text-foreground">PROFILE SETUP</p>
                <p className="text-xs text-muted-foreground font-body">Complete your user profile</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Circle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-display text-foreground">SECTOR DISCOVERY</p>
                <p className="text-xs text-muted-foreground font-body">
                  Discover profitable affiliate sectors
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Circle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-display text-foreground">SECTOR SELECTION</p>
                <p className="text-xs text-muted-foreground font-body">
                  Choose a sector to start automation
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Circle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-display text-foreground">AFFILIATE ENROLLMENT</p>
                <p className="text-xs text-muted-foreground font-body">
                  Automatic enrollment into affiliate networks
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Circle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-display text-foreground">DASHBOARD ACCESS</p>
                <p className="text-xs text-muted-foreground font-body">
                  Monitor your automated workflow
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Circle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-display text-foreground">EARNING TRACKING</p>
                <p className="text-xs text-muted-foreground font-body">
                  Track earnings and manage wallet
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
