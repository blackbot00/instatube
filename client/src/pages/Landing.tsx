import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function Landing() {
  const handleLogin = () => {
    window.location.href = '/api/login';
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl font-bold text-foreground" data-testid="landing-title">
                📥 InstaTube BH
              </h1>
              <span className="hidden sm:inline-block px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
                Pro
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button variant="ghost" onClick={handleLogin} data-testid="button-login">
                Login
              </Button>
              <Button onClick={handleLogin} data-testid="button-signup">
                Sign Up
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl md:text-6xl font-bold text-foreground mb-6" data-testid="hero-title">
            Download Your Favorite Content
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Paste any Instagram or YouTube link and download in multiple formats. 
            Sign up for unlimited downloads!
          </p>
          <Button 
            size="lg" 
            onClick={handleLogin}
            className="text-lg px-8 py-4"
            data-testid="button-get-started"
          >
            Get Started Free
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card className="text-center">
            <CardContent className="p-8">
              <div className="text-6xl mb-4">⚡</div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Lightning Fast</h3>
              <p className="text-muted-foreground">Download content in seconds with our optimized processing engine</p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-8">
              <div className="text-6xl mb-4">🔒</div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Secure & Private</h3>
              <p className="text-muted-foreground">Your links and downloads are processed securely with no data stored</p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-8">
              <div className="text-6xl mb-4">📱</div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Mobile Friendly</h3>
              <p className="text-muted-foreground">Works perfectly on all devices and screen sizes</p>
            </CardContent>
          </Card>
        </div>

        {/* Pricing Comparison */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-16">
          <Card className="border-2">
            <CardContent className="p-8 text-center">
              <h3 className="text-2xl font-bold text-foreground mb-4">Guest Access</h3>
              <div className="text-4xl font-bold text-foreground mb-4">Free</div>
              <ul className="text-left space-y-3 text-muted-foreground mb-6">
                <li>✅ 3 downloads per day</li>
                <li>✅ YouTube & Instagram support</li>
                <li>✅ Multiple formats (MP4, MP3, thumbnail)</li>
                <li>❌ Download history</li>
                <li>❌ Priority processing</li>
              </ul>
              <p className="text-sm text-muted-foreground">
                No signup required - start downloading immediately!
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 border-primary relative">
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
              <span className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium">
                Recommended
              </span>
            </div>
            <CardContent className="p-8 text-center">
              <h3 className="text-2xl font-bold text-foreground mb-4">Registered User</h3>
              <div className="text-4xl font-bold text-primary mb-4">Free</div>
              <ul className="text-left space-y-3 text-muted-foreground mb-6">
                <li>✅ Unlimited downloads</li>
                <li>✅ YouTube & Instagram support</li>
                <li>✅ Multiple formats (MP4, MP3, thumbnail)</li>
                <li>✅ Download history</li>
                <li>✅ Priority processing</li>
              </ul>
              <Button onClick={handleLogin} className="w-full" data-testid="button-signup-premium">
                Sign Up Now
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action */}
        <div className="text-center">
          <h3 className="text-3xl font-bold text-foreground mb-4">
            Ready to start downloading?
          </h3>
          <p className="text-xl text-muted-foreground mb-6">
            Join thousands of users who trust InstaTube BH for their content downloads
          </p>
          <Button 
            size="lg" 
            onClick={handleLogin}
            className="text-lg px-8 py-4"
            data-testid="button-final-cta"
          >
            Start Downloading Now
          </Button>
        </div>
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
