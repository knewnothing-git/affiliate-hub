import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Wallet, TrendingUp, Shield, Zap, Terminal } from 'lucide-react';

export default function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-background cyber-grid-bg cyber-scanlines relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-accent/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="container mx-auto px-4 py-8 relative z-10">
        <header className="flex justify-between items-center mb-16">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 cyber-cut-corner-sm bg-gradient-to-br from-primary to-secondary flex items-center justify-center cyber-glow">
              <Terminal className="w-7 h-7 text-background" />
            </div>
            <div>
              <span className="text-2xl font-display text-primary text-shadow-glow">AFFILIATE</span>
              <span className="text-2xl font-display text-accent text-shadow-glow-accent">HUB</span>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-6">
                <div className="inline-block px-4 py-2 cyber-border cyber-cut-corner-sm bg-card/50 backdrop-blur-sm">
                  <span className="text-sm font-display text-primary cyber-flicker">SYSTEM ONLINE</span>
                </div>
                
                <h1 className="text-5xl md:text-6xl font-display leading-tight">
                  <span className="block text-foreground">AUTOMATE YOUR</span>
                  <span className="block text-primary text-shadow-glow mt-2">AFFILIATE</span>
                  <span className="block text-accent text-shadow-glow-accent">SUCCESS</span>
                </h1>
                
                <p className="text-lg text-muted-foreground font-body font-medium">
                  Streamline affiliate network integrations, manage multi-currency wallets, and
                  automate earnings synchronization—all in one powerful platform.
                </p>
              </div>

              <div className="space-y-4">
                <Button
                  onClick={login}
                  disabled={isLoggingIn}
                  size="lg"
                  className="w-full md:w-auto text-lg px-8 py-6 font-display cyber-cut-corner cyber-glow hover:cyber-glow-lg transition-all duration-300 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
                >
                  {isLoggingIn ? (
                    <>
                      <span className="cyber-pulse">CONNECTING...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="mr-2 h-5 w-5" />
                      ACCESS SYSTEM
                    </>
                  )}
                </Button>
                <p className="text-sm text-muted-foreground font-body">
                  <span className="text-primary">◆</span> Secure authentication powered by Internet Identity
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-8">
                <div className="space-y-3 cyber-border cyber-cut-corner-sm p-4 bg-card/30 backdrop-blur-sm hover:bg-card/50 transition-all duration-300 group">
                  <div className="w-12 h-12 cyber-cut-corner-sm bg-primary/20 flex items-center justify-center group-hover:cyber-glow transition-all duration-300">
                    <Wallet className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-display text-sm text-foreground">MULTI-CURRENCY</h3>
                  <p className="text-xs text-muted-foreground font-body">Custodial wallet system</p>
                </div>
                
                <div className="space-y-3 cyber-border-secondary cyber-cut-corner-sm p-4 bg-card/30 backdrop-blur-sm hover:bg-card/50 transition-all duration-300 group">
                  <div className="w-12 h-12 cyber-cut-corner-sm bg-secondary/20 flex items-center justify-center group-hover:cyber-glow-secondary transition-all duration-300">
                    <TrendingUp className="w-6 h-6 text-secondary" />
                  </div>
                  <h3 className="font-display text-sm text-foreground">AUTO SYNC</h3>
                  <p className="text-xs text-muted-foreground font-body">Real-time earnings</p>
                </div>
                
                <div className="space-y-3 cyber-border-accent cyber-cut-corner-sm p-4 bg-card/30 backdrop-blur-sm hover:bg-card/50 transition-all duration-300 group">
                  <div className="w-12 h-12 cyber-cut-corner-sm bg-accent/20 flex items-center justify-center group-hover:cyber-glow-accent transition-all duration-300">
                    <Shield className="w-6 h-6 text-accent" />
                  </div>
                  <h3 className="font-display text-sm text-foreground">SECURE</h3>
                  <p className="text-xs text-muted-foreground font-body">Enterprise-grade</p>
                </div>
              </div>
            </div>

            <div className="hidden md:block">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 via-secondary/20 to-accent/20 rounded-lg blur-2xl" />
                <div className="relative cyber-border cyber-cut-corner bg-card/80 backdrop-blur-md p-8 shadow-2xl">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 cyber-holographic cyber-cut-corner-sm cyber-border">
                      <div>
                        <p className="text-xs font-display text-muted-foreground mb-1">TOTAL EARNINGS</p>
                        <p className="text-3xl font-display text-primary text-shadow-glow">$24,582.00</p>
                      </div>
                      <div className="w-14 h-14 cyber-cut-corner-sm bg-primary/20 flex items-center justify-center cyber-pulse">
                        <TrendingUp className="w-7 h-7 text-primary" />
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      {[
                        { network: 'NETWORK_A', amount: '$8,420', status: 'SYNCED', color: 'primary' },
                        { network: 'NETWORK_B', amount: '$12,162', status: 'SYNCED', color: 'secondary' },
                        { network: 'NETWORK_C', amount: '$4,000', status: 'PENDING', color: 'accent' },
                      ].map((item, i) => (
                        <div
                          key={i}
                          className={`flex items-center justify-between p-3 cyber-border-${item.color} cyber-cut-corner-sm bg-muted/30 backdrop-blur-sm hover:bg-muted/50 transition-all duration-300`}
                        >
                          <div>
                            <p className="font-display text-sm text-foreground">{item.network}</p>
                            <p className={`text-xs font-body text-${item.color}`}>◆ {item.status}</p>
                          </div>
                          <p className="font-display text-lg text-foreground">{item.amount}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        <footer className="mt-24 text-center text-sm text-muted-foreground font-body">
          <div className="inline-flex items-center gap-2 cyber-border cyber-cut-corner-sm px-6 py-3 bg-card/30 backdrop-blur-sm">
            <span>© 2025. Built with</span>
            <span className="text-secondary">♥</span>
            <span>using</span>
            <a
              href="https://caffeine.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:text-shadow-glow transition-all duration-300 font-display"
            >
              CAFFEINE.AI
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
