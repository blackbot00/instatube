import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  BarChart3, 
  Users, 
  Calendar, 
  Server, 
  Edit, 
  Ban, 
  Check, 
  Trash2,
  Download as DownloadIcon,
  UserPlus,
  Settings,
  FileText,
  RefreshCw
} from 'lucide-react';
import type { User, Download as DownloadType, AdminLog } from '@shared/schema';

type AdminSection = 'dashboard' | 'users' | 'settings' | 'logs';

interface AdminStats {
  totalDownloads: number;
  todayDownloads: number;
  activeUsers: number;
  platformStats: { platform: string; count: number }[];
}

export default function AdminDashboard() {
  const [activeSection, setActiveSection] = useState<AdminSection>('dashboard');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch admin stats
  const { data: stats } = useQuery<AdminStats>({
    queryKey: ['/api/admin/stats'],
    retry: false,
  });

  // Fetch users
  const { data: users = [] } = useQuery<User[]>({
    queryKey: ['/api/admin/users'],
    retry: false,
  });

  // Fetch recent downloads
  const { data: recentDownloads = [] } = useQuery<DownloadType[]>({
    queryKey: ['/api/admin/downloads'],
    retry: false,
  });

  // Fetch admin logs
  const { data: logs = [] } = useQuery<AdminLog[]>({
    queryKey: ['/api/admin/logs'],
    retry: false,
  });

  // Update user mutation
  const updateUserMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<User> }) => {
      await apiRequest('PATCH', `/api/admin/users/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({
        title: "User Updated",
        description: "User status has been updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const toggleUserBlock = (user: User) => {
    updateUserMutation.mutate({
      id: user.id,
      updates: { blocked: !user.blocked }
    });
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

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'logs', label: 'Logs', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center space-x-3">
            <h1 className="text-xl font-bold text-foreground" data-testid="admin-title">
              📥 InstaTube Admin
            </h1>
            <Badge variant="secondary">Dashboard</Badge>
          </div>
          
          <div className="flex items-center space-x-4">
            <span className="text-sm text-muted-foreground">
              Admin: <span className="font-medium text-foreground">admin@instaTube.com</span>
            </span>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => window.location.href = '/'}
              data-testid="button-exit-admin"
            >
              Exit Admin
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Admin Sidebar */}
        <aside className="w-64 bg-card border-r border-border min-h-screen">
          <nav className="p-4">
            <ul className="space-y-2">
              {navItems.map(({ id, label, icon: Icon }) => (
                <li key={id}>
                  <Button
                    variant={activeSection === id ? 'default' : 'ghost'}
                    className="w-full justify-start"
                    onClick={() => setActiveSection(id as AdminSection)}
                    data-testid={`nav-${id}`}
                  >
                    <Icon className="mr-3 h-4 w-4" />
                    {label}
                  </Button>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Admin Content */}
        <main className="flex-1 p-6 bg-background">
          
          {/* Dashboard Section */}
          {activeSection === 'dashboard' && (
            <div className="space-y-6" data-testid="dashboard-section">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Downloads</p>
                        <p className="text-3xl font-bold text-foreground" data-testid="stat-total-downloads">
                          {stats?.totalDownloads?.toLocaleString() || '0'}
                        </p>
                      </div>
                      <div className="p-3 bg-primary/10 rounded-lg">
                        <DownloadIcon className="text-primary h-6 w-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Active Users</p>
                        <p className="text-3xl font-bold text-foreground" data-testid="stat-active-users">
                          {stats?.activeUsers?.toLocaleString() || '0'}
                        </p>
                      </div>
                      <div className="p-3 bg-accent/10 rounded-lg">
                        <Users className="text-accent h-6 w-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Today's Downloads</p>
                        <p className="text-3xl font-bold text-foreground" data-testid="stat-today-downloads">
                          {stats?.todayDownloads?.toLocaleString() || '0'}
                        </p>
                      </div>
                      <div className="p-3 bg-emerald-100 dark:bg-emerald-900/20 rounded-lg">
                        <Calendar className="text-emerald-600 h-6 w-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Server Status</p>
                        <p className="text-lg font-semibold text-primary">Online</p>
                      </div>
                      <div className="p-3 bg-primary/10 rounded-lg">
                        <Server className="text-primary h-6 w-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Platform Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Platform Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {stats?.platformStats?.map((stat) => {
                      const total = stats.totalDownloads || 1;
                      const percentage = Math.round((stat.count / total) * 100);
                      return (
                        <div key={stat.platform} className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <span className="text-xl">
                              {stat.platform === 'youtube' ? '🎥' : '📸'}
                            </span>
                            <span className="font-medium text-foreground capitalize">
                              {stat.platform}
                            </span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="w-32 bg-muted rounded-full h-2">
                              <div 
                                className="bg-primary h-2 rounded-full" 
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium text-foreground">{percentage}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Downloads */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Downloads</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground text-sm">Platform</th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground text-sm">Format</th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground text-sm">User</th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground text-sm">Time</th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground text-sm">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {recentDownloads.map((download) => (
                          <tr key={download.id} data-testid={`download-row-${download.id}`}>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                <span className="text-lg">
                                  {download.platform === 'youtube' ? '🎥' : '📸'}
                                </span>
                                <span className="text-sm text-foreground capitalize">{download.platform}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-sm text-foreground uppercase">{download.format}</td>
                            <td className="py-3 px-4 text-sm text-muted-foreground">
                              {download.userId ? 'Registered User' : download.guestId}
                            </td>
                            <td className="py-3 px-4 text-sm text-muted-foreground">
                              {getTimeAgo(download.createdAt)}
                            </td>
                            <td className="py-3 px-4">
                              <Badge variant="secondary" className="bg-primary/10 text-primary">
                                {download.status}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Users Section */}
          {activeSection === 'users' && (
            <div className="space-y-6" data-testid="users-section">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>User Management</CardTitle>
                    <Button data-testid="button-add-user">
                      <UserPlus className="mr-2 h-4 w-4" />
                      Add User
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* User Filters */}
                  <div className="flex flex-wrap gap-4 mb-6">
                    <select className="px-3 py-2 border border-input bg-background text-foreground rounded-lg focus:ring-2 focus:ring-ring">
                      <option>All Users</option>
                      <option>Registered</option>
                      <option>Guests</option>
                      <option>Blocked</option>
                    </select>
                    <Input placeholder="Search users..." className="max-w-xs" />
                  </div>
                  
                  {/* Users Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground text-sm">User</th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground text-sm">Role</th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground text-sm">Last Active</th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground text-sm">Status</th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground text-sm">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {users.map((user) => (
                          <tr key={user.id} data-testid={`user-row-${user.id}`}>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                                  <Users className="text-primary h-4 w-4" />
                                </div>
                                <div>
                                  <p className="font-medium text-foreground text-sm">{user.email}</p>
                                  <p className="text-xs text-muted-foreground">ID: #{user.id.slice(0, 8)}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                                {user.role}
                              </Badge>
                            </td>
                            <td className="py-3 px-4 text-sm text-muted-foreground">
                              {getTimeAgo(user.updatedAt || user.createdAt || new Date().toISOString())}
                            </td>
                            <td className="py-3 px-4">
                              <Badge variant={user.blocked ? 'destructive' : 'secondary'}>
                                {user.blocked ? 'Blocked' : 'Active'}
                              </Badge>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex space-x-2">
                                <Button 
                                  size="sm" 
                                  variant="ghost"
                                  onClick={() => toggleUserBlock(user)}
                                  data-testid={`button-toggle-user-${user.id}`}
                                >
                                  {user.blocked ? <Check className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Settings Section */}
          {activeSection === 'settings' && (
            <div className="space-y-6" data-testid="settings-section">
              <Card>
                <CardHeader>
                  <CardTitle>Download Limits</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Guest Daily Limit
                      </label>
                      <Input type="number" defaultValue="3" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Registered User Limit
                      </label>
                      <Input value="Unlimited" disabled className="bg-muted" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>System Settings</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-foreground">Maintenance Mode</p>
                        <p className="text-sm text-muted-foreground">Temporarily disable downloads</p>
                      </div>
                      <Button variant="outline" size="sm">Toggle</Button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-foreground">Email Notifications</p>
                        <p className="text-sm text-muted-foreground">Get notified of system events</p>
                      </div>
                      <Button variant="outline" size="sm">Enable</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Logs Section */}
          {activeSection === 'logs' && (
            <div className="space-y-6" data-testid="logs-section">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>System Logs</CardTitle>
                    <div className="flex space-x-3">
                      <Button data-testid="button-export-logs">
                        <DownloadIcon className="mr-2 h-4 w-4" />
                        Export CSV
                      </Button>
                      <Button variant="secondary" data-testid="button-refresh-logs">
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Refresh
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Log Filters */}
                  <div className="flex flex-wrap gap-4 mb-6">
                    <select className="px-3 py-2 border border-input bg-background text-foreground rounded-lg focus:ring-2 focus:ring-ring">
                      <option>All Actions</option>
                      <option>Downloads</option>
                      <option>User Actions</option>
                      <option>Admin Actions</option>
                      <option>Errors</option>
                    </select>
                    <Input type="date" className="max-w-xs" />
                    <Input placeholder="Search logs..." className="max-w-xs" />
                  </div>
                  
                  {/* Logs Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground text-sm">Timestamp</th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground text-sm">Action</th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground text-sm">Admin</th>
                          <th className="text-left py-3 px-4 font-medium text-muted-foreground text-sm">Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {logs.map((log) => (
                          <tr key={log.id} data-testid={`log-row-${log.id}`}>
                            <td className="py-3 px-4 text-sm text-muted-foreground">
                              {new Date(log.createdAt || new Date()).toLocaleString()}
                            </td>
                            <td className="py-3 px-4 text-sm text-foreground">{log.action}</td>
                            <td className="py-3 px-4 text-sm text-muted-foreground">
                              Admin #{log.adminId?.slice(0, 8)}
                            </td>
                            <td className="py-3 px-4 text-sm text-muted-foreground">
                              {log.details}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
