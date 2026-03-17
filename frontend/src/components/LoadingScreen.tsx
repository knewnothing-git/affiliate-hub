import { Terminal } from 'lucide-react';

export default function LoadingScreen() {
  return (
    <div className="min-h-screen bg-background cyber-grid-bg cyber-scanlines flex items-center justify-center relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="text-center space-y-8 relative z-10">
        <div className="flex justify-center">
          <div className="w-24 h-24 cyber-cut-corner bg-gradient-to-br from-primary via-secondary to-accent flex items-center justify-center cyber-pulse relative">
            <Terminal className="w-14 h-14 text-background" />
            <div className="absolute inset-0 cyber-cut-corner border-2 border-primary animate-ping" />
          </div>
        </div>
        
        <div className="space-y-4">
          <div>
            <span className="text-3xl font-display text-primary text-shadow-glow">AFFILIATE</span>
            <span className="text-3xl font-display text-accent text-shadow-glow-accent">HUB</span>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-3 text-muted-foreground font-body">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                <span className="w-2 h-2 bg-secondary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                <span className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
              </div>
              <span className="font-display text-sm cyber-flicker">ACCESSING SYSTEM</span>
            </div>
            
            <div className="w-64 h-1 bg-muted/30 rounded-full overflow-hidden mx-auto">
              <div className="h-full bg-gradient-to-r from-primary via-secondary to-accent animate-pulse" style={{ width: '60%' }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
