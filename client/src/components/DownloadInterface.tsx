import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { Download, Copy, Link, Clipboard } from 'lucide-react';

type Platform = 'youtube' | 'instagram';
type Format = 'mp4' | 'mp3' | 'thumbnail';

export default function DownloadInterface() {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>('youtube');
  const [selectedFormat, setSelectedFormat] = useState<Format>('mp4');
  const [url, setUrl] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [downloadReady, setDownloadReady] = useState(false);
  
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get guest download count
  const { data: guestCount } = useQuery({
    queryKey: ['/api/downloads/guest-count'],
    enabled: !isAuthenticated,
    retry: false,
  });

  const downloadMutation = useMutation({
    mutationFn: async (data: { url: string; platform: Platform; format: Format }) => {
      const response = await apiRequest('POST', '/api/downloads', data);
      return response.json();
    },
    onSuccess: () => {
      setDownloadReady(true);
      queryClient.invalidateQueries({ queryKey: ['/api/downloads/history'] });
      queryClient.invalidateQueries({ queryKey: ['/api/downloads/guest-count'] });
      toast({
        title: "Download Ready!",
        description: "Your file has been processed successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Download Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDownload = async () => {
    if (!url.trim()) {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setDownloadReady(false);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) {
          clearInterval(progressInterval);
          return 95;
        }
        return prev + Math.random() * 15;
      });
    }, 300);

    try {
      await downloadMutation.mutateAsync({
        url,
        platform: selectedPlatform,
        format: selectedFormat,
      });
      setProgress(100);
    } catch (error) {
      clearInterval(progressInterval);
    } finally {
      setIsProcessing(false);
      clearInterval(progressInterval);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setUrl(text);
    } catch (err) {
      toast({
        title: "Clipboard Error",
        description: "Unable to access clipboard",
        variant: "destructive",
      });
    }
  };

  const handleCopyLink = async () => {
    const mockLink = 'https://instaTube.bh/download/abc123';
    try {
      await navigator.clipboard.writeText(mockLink);
      toast({
        title: "Link Copied",
        description: "Download link copied to clipboard!",
      });
    } catch (err) {
      toast({
        title: "Copy Failed",
        description: "Unable to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const currentCount = isAuthenticated ? 'Unlimited' : `${(guestCount as { count: number })?.count || 0}/3`;
  const limitText = isAuthenticated ? '(Registered User)' : '(Guest Limit)';

  return (
    <div className="max-w-2xl mx-auto mb-12">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4" data-testid="hero-title">
          Download Your Favorite Content
        </h2>
        <p className="text-xl text-muted-foreground mb-2" data-testid="hero-description">
          Paste any Instagram or YouTube link and download in seconds
        </p>
        <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
          <span>Daily Downloads:</span>
          <span className="font-semibold text-foreground" data-testid="daily-count">
            {currentCount}
          </span>
          <span className={`text-xs ${isAuthenticated ? 'text-primary' : ''}`}>
            {limitText}
          </span>
        </div>
      </div>

      <Card className="shadow-lg">
        <CardContent className="p-8">
          {/* Platform Selector */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-foreground mb-3">
              Select Platform
            </label>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant={selectedPlatform === 'youtube' ? 'default' : 'outline'}
                className="flex items-center justify-center p-4 h-auto"
                onClick={() => setSelectedPlatform('youtube')}
                data-testid="platform-youtube"
              >
                <span className="text-2xl mr-2">🎥</span>
                YouTube
              </Button>
              <Button
                variant={selectedPlatform === 'instagram' ? 'default' : 'outline'}
                className="flex items-center justify-center p-4 h-auto"
                onClick={() => setSelectedPlatform('instagram')}
                data-testid="platform-instagram"
              >
                <span className="text-2xl mr-2">📸</span>
                Instagram
              </Button>
            </div>
          </div>

          {/* URL Input */}
          <div className="mb-6">
            <label htmlFor="url-input" className="block text-sm font-medium text-foreground mb-3">
              Paste Link Here
            </label>
            <div className="relative">
              <Input
                id="url-input"
                type="url"
                placeholder={
                  selectedPlatform === 'youtube'
                    ? 'https://www.youtube.com/watch?v=...'
                    : 'https://www.instagram.com/p/...'
                }
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="pr-12"
                data-testid="input-url"
              />
              <Button
                size="icon"
                variant="ghost"
                className="absolute right-3 top-1/2 transform -translate-y-1/2"
                onClick={handlePaste}
                data-testid="button-paste"
              >
                <Clipboard className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Format Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-foreground mb-3">
              Download Format
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Button
                variant={selectedFormat === 'mp4' ? 'default' : 'outline'}
                className="flex items-center justify-center p-3"
                onClick={() => setSelectedFormat('mp4')}
                data-testid="format-mp4"
              >
                <i className="fas fa-video mr-2"></i>
                Video (MP4)
              </Button>
              <Button
                variant={selectedFormat === 'mp3' ? 'default' : 'outline'}
                className="flex items-center justify-center p-3"
                onClick={() => setSelectedFormat('mp3')}
                data-testid="format-mp3"
              >
                <i className="fas fa-music mr-2"></i>
                Audio (MP3)
              </Button>
              <Button
                variant={selectedFormat === 'thumbnail' ? 'default' : 'outline'}
                className="flex items-center justify-center p-3"
                onClick={() => setSelectedFormat('thumbnail')}
                data-testid="format-thumbnail"
              >
                <i className="fas fa-image mr-2"></i>
                Thumbnail
              </Button>
            </div>
          </div>

          {/* Download Button */}
          <Button
            onClick={handleDownload}
            disabled={isProcessing || downloadMutation.isPending}
            className="w-full py-4 text-lg font-semibold transform hover:scale-105 transition-all duration-200"
            data-testid="button-download"
          >
            {isProcessing ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                Processing...
              </>
            ) : (
              <>
                <Download className="mr-2 h-5 w-5" />
                Download Now
              </>
            )}
          </Button>

          {/* Progress Bar */}
          {isProcessing && (
            <div className="mt-6" data-testid="progress-container">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-foreground">Processing...</span>
                <span className="text-sm text-muted-foreground" data-testid="progress-text">
                  {Math.round(progress)}%
                </span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          )}

          {/* Download Success */}
          {downloadReady && !isProcessing && (
            <div className="mt-6 p-4 bg-primary/10 border border-primary/20 rounded-lg" data-testid="download-success">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <i className="fas fa-check-circle text-primary text-xl mr-3"></i>
                  <div>
                    <p className="font-medium text-foreground">Download Ready!</p>
                    <p className="text-sm text-muted-foreground">Your file is ready to download</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={handleCopyLink}
                    data-testid="button-copy-link"
                  >
                    <Copy className="mr-1 h-4 w-4" />
                    Copy Link
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toast({ title: "Shortened link: https://tinyurl.com/abc123" })}
                    data-testid="button-shorten-link"
                  >
                    <Link className="mr-1 h-4 w-4" />
                    Shorten
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
