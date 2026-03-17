import { useState } from 'react';
import { useSaveCallerUserProfile } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserRole } from '../backend';
import { toast } from 'sonner';
import { Loader2, Terminal } from 'lucide-react';

export default function ProfileSetupModal() {
  const [username, setUsername] = useState('');
  const { identity } = useInternetIdentity();
  const saveProfile = useSaveCallerUserProfile();
  const queryClient = useQueryClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim()) {
      toast.error('Please enter a username');
      return;
    }

    if (!identity) {
      toast.error('Identity not available');
      return;
    }

    try {
      await saveProfile.mutateAsync({
        username: username.trim(),
        role: UserRole.user,
        walletAddress: identity.getPrincipal().toString(),
        avatarUrl: undefined,
      });
      toast.success('Profile created successfully!');
      // Invalidate queries to trigger navigation
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      queryClient.invalidateQueries({ queryKey: ['isAdmin'] });
    } catch (error) {
      toast.error('Failed to create profile');
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-background cyber-grid-bg cyber-scanlines flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/3 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <Card className="w-full max-w-md cyber-border cyber-cut-corner bg-card/90 backdrop-blur-md relative z-10">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 cyber-cut-corner bg-gradient-to-br from-primary to-secondary flex items-center justify-center cyber-glow">
              <Terminal className="w-9 h-9 text-background" />
            </div>
          </div>
          <CardTitle className="text-2xl font-display text-primary text-shadow-glow">SYSTEM ACCESS</CardTitle>
          <CardDescription className="font-body text-muted-foreground">
            Initialize your profile to access the platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="username" className="font-display text-sm text-foreground">USERNAME</Label>
              <Input
                id="username"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={saveProfile.isPending}
                autoFocus
                className="cyber-border cyber-cut-corner-sm bg-input/50 backdrop-blur-sm font-body focus:cyber-glow transition-all duration-300"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-display text-sm text-foreground">WALLET ADDRESS</Label>
              <Input
                value={identity?.getPrincipal().toString().slice(0, 20) + '...'}
                disabled
                className="text-muted-foreground cyber-border cyber-cut-corner-sm bg-muted/30 font-body"
              />
              <p className="text-xs text-muted-foreground font-body">
                <span className="text-primary">◆</span> Auto-generated from your identity
              </p>
            </div>

            <Button 
              type="submit" 
              className="w-full font-display cyber-cut-corner cyber-glow hover:cyber-glow-lg transition-all duration-300 bg-gradient-to-r from-primary to-secondary" 
              disabled={saveProfile.isPending}
            >
              {saveProfile.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  INITIALIZING...
                </>
              ) : (
                'CREATE PROFILE'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
