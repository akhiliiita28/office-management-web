import React, { useState, useEffect, useCallback } from 'react';
import { Bell, Check, Loader2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import { toast } from 'react-hot-toast';
import axiosInstance from '@/utils/axiosInstance';
import { API_PATHS, BASE_URL } from '@/utils/apiPath';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

let hasFiredInitialToastGlobal = false;

export default function NotificationBell() {
  const { token } = useSelector(state => state.auth);
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasInitialLoaded, setHasInitialLoaded] = useState(false);

  // 1. Initial Load for Missed Notifications
  useEffect(() => {
    if (!token || hasFiredInitialToastGlobal) return;

    const fetchInitialUnread = async () => {
      hasFiredInitialToastGlobal = true;
      try {
        const res = await axiosInstance.get(API_PATHS.NOTIFICATIONS.GET_UNREAD_COUNT);
        const count = res.data.data.count;
        setUnreadCount(count);

        if (count === 1) {
          // Fetch exact unread to toast them individually
          const notifRes = await axiosInstance.get(API_PATHS.NOTIFICATIONS.GET_ALL);
          const singleUnread = notifRes.data.data.notifications.find(n => !n.is_read);
          if (singleUnread) {
            toast.success(singleUnread.title + ": " + singleUnread.message);
          }
        } else if (count > 1) {
          // Grouped toast
          toast(`You have ${count} missed notifications. Click the bell icon to view them.`, {
            icon: '🔔',
            duration: 1000
          });
        }
      } catch (error) {
        console.error("Failed to load missed notifications", error);
      } finally {
        setHasInitialLoaded(true);
      }
    };

    fetchInitialUnread();
  }, [token]);

  const processedNotifs = React.useRef(new Set());

  // 2. Setup Socket Connection
  useEffect(() => {
    if (!token) return;

    const newSocket = io(BASE_URL, {
      auth: { token }
    });

    newSocket.on('connect', () => {
      console.log('Connected to real-time notifications');
    });

    newSocket.on('new_notification', (notification) => {
      if (processedNotifs.current.has(notification.id)) return;
      processedNotifs.current.add(notification.id);

      // Show instant toast
      toast.success(notification.title + ": " + notification.message);
      
      // Update badge
      setUnreadCount(prev => prev + 1);
      
      // Prepend to list if loaded
      setNotifications(prev => [notification, ...prev]);
    });

    setSocket(newSocket);

    return () => newSocket.disconnect();
  }, [token]);

  // 3. Fetch full list when dropdown opens
  useEffect(() => {
    if (isOpen) {
      loadNotifications();
    }
  }, [isOpen]);

  const loadNotifications = async () => {
    setIsLoading(true);
    try {
      const res = await axiosInstance.get(API_PATHS.NOTIFICATIONS.GET_ALL);
      setNotifications(res.data.data.notifications);
      // recalculate unread from actual data to be perfectly synced
      setUnreadCount(res.data.data.notifications.filter(n => !n.is_read).length);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await axiosInstance.patch(API_PATHS.NOTIFICATIONS.MARK_READ(id));
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      toast.error("Failed to mark as read");
    }
  };

  const markAllAsRead = async () => {
    try {
      await axiosInstance.post(API_PATHS.NOTIFICATIONS.MARK_ALL_READ);
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
      toast.success("All caught up!");
    } catch (error) {
      toast.error("Failed to clear notifications");
    }
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <Badge variant="destructive" className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full p-0 text-[10px] animate-in zoom-in">
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0 border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between px-4 py-3 border-b dark:border-slate-800">
          <span className="font-semibold text-sm">Notifications</span>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" className="h-auto p-0 text-xs text-primary" onClick={markAllAsRead}>
              Mark all as read
            </Button>
          )}
        </div>
        
        <div className="max-h-80 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : notifications.filter(n => !n.is_read).length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
              <Bell className="w-8 h-8 mb-2 opacity-20" />
              <p className="text-sm">You have no new notifications</p>
            </div>
          ) : (
            <div className="flex flex-col">
              {notifications.filter(n => !n.is_read).map(n => (
                <div 
                  key={n.id} 
                  className={`flex flex-col px-4 py-3 border-b dark:border-slate-800 transition-colors bg-primary/5 dark:bg-primary/10 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer`}
                  onClick={() => markAsRead(n.id)}
                >
                  <div className="flex justify-between items-start gap-2 mb-1">
                    <span className="font-semibold text-sm line-clamp-1">{n.title}</span>
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap pt-0.5">{dayjs(n.created_at).fromNow(true)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {n.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
