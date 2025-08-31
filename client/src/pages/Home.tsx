import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/contexts/ThemeContext';
import DownloadInterface from '@/components/DownloadInterface';
import DownloadHistory from '@/components/DownloadHistory';
import AdminDashboard from '@/components/AdminDashboard';
import { isUnauthorizedError } from '@/lib/authUtils';
import { useState } from 'react';
import { Moon, Sun, Settings } from 'lucide-react';

export default function Home() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const { theme, toggleTheme } = useTheme();
  const [showAdmin, setShowAdmin] = useState(false);

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const handleLogout = () => {
    window.location.href = '/api/logout';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  if (showAdmin && (user as any)?.role === 'admin') {
    return (
      <div>
        <AdminDashboard />
        <Button
          onClick={() => setShowAdmin(false)}
          className="fixed bottom-4 right-4 z-50"
          data-testid="button-exit-admin-mode"
        >
          Exit Admin
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl font-bold text-foreground" data-testid="home-title">
                📥 InstaTube BH
              </h1>
              <span className="hidden sm:inline-block px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
                Pro
              </span>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Theme Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                data-testid="button-theme-toggle"
              >
                {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </Button>

              {/* Admin Button */}
              {(user as any)?.role === 'admin' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAdmin(true)}
                  data-testid="button-admin-panel"
                >
                  <Settings className="mr-1 h-4 w-4" />
                  Admin
                </Button>
              )}

              {/* User Menu */}
              <div className="flex items-center space-x-3">
                <span className="text-sm text-muted-foreground">
                  Welcome, <span className="font-medium text-foreground" data-testid="user-email">{(user as any)?.email}</span>
                </span>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleLogout}
                  data-testid="button-logout"
                >
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <DownloadInterface />
        
        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-card rounded-xl p-6 border border-border shadow-sm">
            <div className="text-3xl mb-4">⚡</div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Lightning Fast</h3>
            <p className="text-muted-foreground">Download content in seconds with our optimized processing</p>
          </div>
          <div className="bg-card rounded-xl p-6 border border-border shadow-sm">
            <div className="text-3xl mb-4">🔒</div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Secure & Private</h3>
            <p className="text-muted-foreground">Your links and downloads are processed securely</p>
          </div>
          <div className="bg-card rounded-xl p-6 border border-border shadow-sm">
            <div className="text-3xl mb-4">📱</div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Mobile Friendly</h3>
            <p className="text-muted-foreground">Works perfectly on all devices and screen sizes</p>
          </div>
        </div>

        <DownloadHistory />
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-muted-foreground text-sm">⚡ Powered by InstaTube Downloader Pro</p>
            <p className="text-xs text-muted-foreground mt-2">© 2024 InstaTube BH. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
