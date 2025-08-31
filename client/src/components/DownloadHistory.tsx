import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Trash2, History } from 'lucide-react';
import type { Download as DownloadType } from '@shared/schema';

export default function DownloadHistory() {
  const { data: downloads = [], isLoading } = useQuery<DownloadType[]>({
    queryKey: ['/api/downloads/history'],
    retry: false,
  });

  const clearHistory = () => {
    if (confirm('Are you sure you want to clear all download history?')) {
      // For now, just refresh the query
      window.location.reload();
    }
  };

  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hours ago`;
    return `${Math.floor(diffInMinutes / 1440)} days ago`;
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-semibold text-foreground" data-testid="history-title">
              Download History
            </CardTitle>
            <Button
              variant="destructive"
              size="sm"
              onClick={clearHistory}
              data-testid="button-clear-history"
            >
              <Trash2 className="mr-1 h-4 w-4" />
              Clear All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="text-muted-foreground mt-2">Loading history...</p>
            </div>
          ) : downloads.length === 0 ? (
            <div className="text-center py-8" data-testid="no-history">
              <History className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No downloads yet. Start by pasting a link above!</p>
            </div>
          ) : (
            <div className="space-y-3" data-testid="history-list">
              {downloads.map((download: DownloadType) => (
                <div
                  key={download.id}
                  className="flex items-center justify-between p-4 bg-muted/50 rounded-lg transition-all hover:bg-muted/70"
                  data-testid={`history-item-${download.id}`}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-xl">
                      {download.platform === 'youtube' ? '🎥' : '📸'}
                    </span>
                    <div>
                      <p className="font-medium text-foreground text-sm" data-testid={`download-title-${download.id}`}>
                        {download.title || `${download.platform} ${download.format.toUpperCase()} Download`}
                      </p>
                      <p className="text-xs text-muted-foreground" data-testid={`download-details-${download.id}`}>
                        {download.format.toUpperCase()} • {getTimeAgo(download.createdAt || new Date().toISOString())}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-primary hover:text-primary/80"
                    data-testid={`button-download-${download.id}`}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
