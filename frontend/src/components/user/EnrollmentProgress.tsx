import { Card, CardContent } from '@/components/ui/card';
import { Activity, Zap } from 'lucide-react';

export default function EnrollmentProgress() {
  return (
    <Card className="cyber-border cyber-cut-corner bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 backdrop-blur-sm border-primary/50 cyber-glow">
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 cyber-cut-corner-sm bg-primary/30 flex items-center justify-center cyber-glow">
            <Zap className="w-6 h-6 text-primary cyber-pulse animate-pulse" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-3">
              <h3 className="font-display text-lg text-foreground">
                ENROLLMENT <span className="text-primary">IN PROGRESS</span>
              </h3>
              <Activity className="w-5 h-5 text-primary animate-spin" />
            </div>
            <p className="text-sm text-muted-foreground font-body">
              Simulating enrollment into affiliate networks for your selected sector...
            </p>
            <div className="flex items-center gap-2 mt-3">
              <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-primary via-secondary to-accent animate-pulse" style={{ width: '100%' }} />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
