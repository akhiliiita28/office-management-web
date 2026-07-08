import React, { useEffect, useState } from 'react';
import { Bell, Check, CheckCircle2, AlertTriangle, FileText, Loader2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

export default function NotificationsPage() {
  const { token } = useSelector((state) => state.auth);
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  const fetchNotifications = async () => {
    try {
      const res = await axiosInstance.get(API_PATHS.NOTIFICATIONS.GET_ALL);
      setNotifications(res.data.data.notifications);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load notifications");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { 
    if (token) fetchNotifications(); 
  }, [token]);

  const handleMarkAsRead = async (id) => {
    try {
      // Optimistic UI update
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      
      await axiosInstance.patch(API_PATHS.NOTIFICATIONS.MARK_READ(id));
    } catch (error) {
      toast.error("Failed to update notification");
      fetchNotifications(); // Revert on failure
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      // Optimistic UI update
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      
      await axiosInstance.post(API_PATHS.NOTIFICATIONS.MARK_ALL_READ);
      toast.success("All notifications marked as read");
    } catch (error) {
      toast.error("Failed to clear notifications");
      fetchNotifications(); // FIXED: Revert layout state back if server rejects
    }
  };

  const getIconConfig = (type) => {
    switch (type?.toUpperCase()) {
      case 'SUCCESS': return { icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' };
      case 'WARNING': return { icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30' };
      case 'INFO': return { icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/30' };
      default: return { icon: Bell, color: 'text-muted-foreground', bg: 'bg-secondary' };
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center p-10">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Client-Side Tab Filters (Saves extra API calls)
  const unreadCount = notifications.filter(n => !n.is_read).length;
  const filteredNotifications = notifications.filter(n => activeTab === 'unread' ? !n.is_read : true);

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10 animate-in fade-in duration-300">
      
      {/* Header Info Block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Notifications</h1>
          <p className="text-sm text-muted-foreground mt-1">Stay updated on your workforce requests and approvals.</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAllAsRead} className="gap-2 shrink-0">
            <Check className="w-4 h-4" /> Mark all as read
          </Button>
        )}
      </div>

      {/* Navigation Filtering Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex items-center justify-between border-b pb-1">
          <TabsList className="bg-transparent h-auto p-0 gap-4 border-none">
            <TabsTrigger 
              value="all" 
              className="data-[state=active]:border-primary data-[state=active]:text-foreground rounded-none border-b-2 border-transparent px-1 pb-3 pt-2 font-medium bg-transparent shadow-none"
            >
              All Alerts
              <Badge variant="secondary" className="ml-2 font-mono">{notifications.length}</Badge>
            </TabsTrigger>
            <TabsTrigger 
              value="unread"
              className="data-[state=active]:border-primary data-[state=active]:text-foreground rounded-none border-b-2 border-transparent px-1 pb-3 pt-2 font-medium bg-transparent shadow-none"
            >
              Unread
              {unreadCount > 0 && (
                <Badge variant="default" className="ml-2 font-mono bg-blue-600 text-white hover:bg-blue-600">{unreadCount}</Badge>
              )}
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value={activeTab} className="pt-4 space-y-3 mt-0">
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-16 bg-card border rounded-2xl border-dashed">
              <Bell className="w-12 h-12 text-muted-foreground mx-auto opacity-20 mb-3" />
              <p className="text-muted-foreground font-medium">You're all caught up!</p>
              <p className="text-xs text-muted-foreground mt-1">No alerts matching this criteria right now.</p>
            </div>
          ) : (
            filteredNotifications.map((notif) => {
              const { icon: Icon, color, bg } = getIconConfig(notif.type);
              
              return (
                <Card 
                  key={notif.id} 
                  className={`transition-all border ${
                    !notif.is_read 
                      ? 'bg-blue-50/20 dark:bg-blue-950/10 border-blue-500/20 shadow-sm' 
                      : 'bg-card shadow-none hover:bg-muted/30'
                  }`}
                >
                  <CardContent className="p-4 flex gap-4 items-start">
                    {/* Modern Dynamic Icon Avatar Box */}
                    <div className={`p-2 rounded-full shrink-0 ${bg} ${color}`}>
                      <Icon className="w-4 h-4" />
                    </div>

                    {/* Text Container Body */}
                    <div className="flex-1 min-w-0 pt-0.5">
                      <div className="flex justify-between items-start gap-4">
                        <h4 className={`text-sm tracking-tight leading-snug ${!notif.is_read ? 'font-bold text-foreground' : 'font-medium text-muted-foreground'}`}>
                          {notif.title}
                        </h4>
                        <span className="text-xs font-mono text-muted-foreground shrink-0 whitespace-nowrap">
                          {new Date(notif.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className={`text-sm mt-1 leading-normal ${!notif.is_read ? 'text-foreground/90' : 'text-muted-foreground/80'}`}>
                        {notif.message}
                      </p>
                    </div>

                    {/* Inline Mark Read Button Trigger */}
                    {!notif.is_read && (
                      <div className="shrink-0 flex items-center self-center pl-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-background rounded-full" 
                          onClick={() => handleMarkAsRead(notif.id)} 
                          title="Mark as read"
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}