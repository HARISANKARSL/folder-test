import { useState } from "react";
import { Bell, Calendar, User, MessageSquare, TrendingUp, BookOpen, Star, Trophy, Flame } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface NotificationsDropdownProps {
  userRole?: 'user' | 'heritage_guide' | 'service_provider';
}

const NotificationsDropdown = ({ userRole = 'user' }: NotificationsDropdownProps) => {
  const [hasUnread, setHasUnread] = useState(true);

  // Group notifications by time periods
  const groupNotificationsByTime = (notifications: any[]) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const thisWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    return {
      today: notifications.filter(n => new Date(n.timestamp || now) >= today),
      yesterday: notifications.filter(n => {
        const date = new Date(n.timestamp || now);
        return date >= yesterday && date < today;
      }),
      thisWeek: notifications.filter(n => {
        const date = new Date(n.timestamp || now);
        return date >= thisWeek && date < yesterday;
      })
    };
  };

  // Heritage Guide / Pandit Notifications
  const heritageGuideNotifications = [
    {
      id: 1,
      type: "ritual_booking",
      icon: "✅",
      title: "Tripindi booked for Oct 15",
      description: "Your ritual is confirmed with Yajman Sharma family",
      time: "2 hours ago",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      unread: true,
      action: "rituals"
    },
    {
      id: 2,
      type: "booking_update",
      icon: "⚠️",
      title: "Anita Sharma rescheduled Mundan",
      description: "Mundan Ceremony moved to Oct 23",
      time: "4 hours ago",
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
      unread: true,
      action: "rituals"
    },
    {
      id: 3,
      type: "service_booking",
      icon: "📖",
      title: "Deluxe Pooja Thali booked",
      description: "Raj Gupta booked add-on for Oct 22",
      time: "1 day ago",
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
      unread: false,
      action: "services"
    },
    {
      id: 4,
      type: "earnings",
      icon: "📊",
      title: "Weekly earnings summary",
      description: "You earned ₹5,200 from 3 rituals last week",
      time: "2 days ago",
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      unread: false,
      action: "earnings"
    },
    {
      id: 5,
      type: "badge",
      icon: "🏆",
      title: "Badge earned!",
      description: "You earned the 'Legacy Preserver' badge",
      time: "3 days ago",
      timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      unread: false,
      action: "profile"
    }
  ];

  // User / Yajman Notifications
  const userNotifications = [
    {
      id: 1,
      type: "ritual_status",
      icon: "📅",
      title: "Tripindi booking confirmed",
      description: "Your ritual is confirmed with Pandit Sharma",
      time: "2 hours ago",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      unread: true,
      action: "rituals"
    },
    {
      id: 2,
      type: "profile",
      icon: "⚠️",
      title: "Profile incomplete",
      description: "Add your gotra details to get personalized suggestions",
      time: "1 day ago",
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
      unread: true,
      action: "profile"
    },
    {
      id: 3,
      type: "family_story",
      icon: "📖",
      title: "New family story shared",
      description: "Uncle Ravi shared a memory about Diwali traditions",
      time: "2 days ago",
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      unread: false,
      action: "stories"
    },
    {
      id: 4,
      type: "gotra_match",
      icon: "🔍",
      title: "Possible lineage match found",
      description: "Match found in Dashashwamedh Bahi 1978",
      time: "3 days ago",
      timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      unread: false,
      action: "explore"
    }
  ];

  // Service Provider Notifications
  const serviceProviderNotifications = [
    {
      id: 1,
      type: "booking_confirmation",
      icon: "📅",
      title: "New booking received",
      description: "Wedding photography booked for Oct 20",
      time: "1 hour ago",
      timestamp: new Date(Date.now() - 60 * 60 * 1000),
      unread: true,
      action: "bookings"
    },
    {
      id: 2,
      type: "service_update",
      icon: "⭐",
      title: "Service rating received",
      description: "5-star rating from Sharma family",
      time: "3 hours ago",
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
      unread: true,
      action: "ratings"
    },
    {
      id: 3,
      type: "payment_received",
      icon: "💰",
      title: "Payment received",
      description: "₹15,000 credited for catering service",
      time: "1 day ago",
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
      unread: false,
      action: "earnings"
    },
    {
      id: 4,
      type: "feedback",
      icon: "💬",
      title: "New feedback received",
      description: "Customer feedback on decoration service",
      time: "2 days ago",
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      unread: false,
      action: "ratings"
    }
  ];

  // Get notifications based on user role
  const getNotifications = () => {
    switch (userRole) {
      case 'heritage_guide':
        return heritageGuideNotifications;
      case 'service_provider':
        return serviceProviderNotifications;
      default:
        return userNotifications;
    }
  };

  const notifications = getNotifications();
  const unreadCount = notifications.filter(n => n.unread).length;
  const groupedNotifications = groupNotificationsByTime(notifications);

  const markAsRead = (notificationId: number) => {
    // In a real app, this would update the backend
  };

  const renderNotificationGroup = (title: string, notifs: any[]) => {
    if (notifs.length === 0) return null;
    
    return (
      <div key={title}>
        <div className="px-3 py-2 text-xs font-medium text-muted-foreground bg-muted/30">
          {title}
        </div>
        {notifs.map((notification) => (
          <DropdownMenuItem 
            key={notification.id} 
            className="flex items-start gap-3 p-4 cursor-pointer hover:bg-muted/50 transition-colors"
            style={{ backgroundColor: '#FFF8F0' }}
            onClick={() => markAsRead(notification.id)}
          >
            <div className="flex-shrink-0 text-lg relative">
              {notification.icon}
              {notification.type === "ritual_booking" && <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full" />}
              {notification.type === "booking_update" && <div className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-500 rounded-full" />}
              {notification.type === "family_story" && <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-gray-900 line-clamp-1">{notification.title}</p>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500 whitespace-nowrap">{notification.time}</span>
                  {notification.unread && (
                    <div className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0" />
                  )}
                </div>
              </div>
              <p className="text-xs text-gray-600 line-clamp-2 mt-1">
                {notification.description}
              </p>
            </div>
          </DropdownMenuItem>
        ))}
      </div>
    );
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="relative h-9 w-9 p-0">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 bg-red-500 text-white text-xs flex items-center justify-center">
              {unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align="end" 
        className="w-80 max-h-96 overflow-y-auto border-0 shadow-lg rounded-xl p-0"
        style={{ boxShadow: '0px 2px 8px rgba(0,0,0,0.1)' }}
      >
        <div className="p-4 border-b">
          <h3 className="font-semibold text-gray-900">Notifications</h3>
        </div>
        <div className="max-h-80 overflow-y-auto">
          {renderNotificationGroup("Today", groupedNotifications.today)}
          {renderNotificationGroup("Yesterday", groupedNotifications.yesterday)}
          {renderNotificationGroup("This Week", groupedNotifications.thisWeek)}
          {notifications.length === 0 && (
            <div className="p-4 text-center text-muted-foreground">
              No notifications
            </div>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NotificationsDropdown;