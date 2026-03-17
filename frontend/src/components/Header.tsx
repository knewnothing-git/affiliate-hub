import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import type { Profile } from '../backend';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Terminal, LogOut, User } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';

interface HeaderProps {
  userProfile: Profile;
}

export default function Header({ userProfile }: HeaderProps) {
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { theme, setTheme } = useTheme();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="border-b border-primary/30 bg-card/80 backdrop-blur-md sticky top-0 z-50 cyber-border">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 cyber-cut-corner-sm bg-gradient-to-br from-primary to-secondary flex items-center justify-center cyber-glow">
              <Terminal className="w-6 h-6 text-background" />
            </div>
            <div className="flex items-center gap-2">
              <div>
                <span className="text-xl font-display text-primary text-shadow-glow">AFFILIATE</span>
                <span className="text-xl font-display text-accent text-shadow-glow-accent">HUB</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="cyber-cut-corner-sm hover:cyber-glow transition-all duration-300"
            >
              <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-accent" />
              <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-primary" />
              <span className="sr-only">Toggle theme</span>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-none cyber-cut-corner-sm hover:cyber-glow transition-all duration-300">
                  <Avatar className="h-10 w-10 cyber-cut-corner-sm cyber-border">
                    <AvatarImage src={userProfile.avatarUrl} alt={userProfile.username} />
                    <AvatarFallback className="bg-primary/20 text-primary font-display">{getInitials(userProfile.username)}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 cyber-border cyber-cut-corner bg-card/95 backdrop-blur-md">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-display text-foreground">{userProfile.username}</p>
                    <p className="text-xs font-body text-muted-foreground">
                      {userProfile.walletAddress.slice(0, 12)}...
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-border" />
                <DropdownMenuItem className="font-body hover:bg-primary/10 hover:text-primary transition-colors">
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-border" />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive font-body hover:bg-destructive/10 transition-colors">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
