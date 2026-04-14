import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Bell, Mail, MessageSquare, Calendar, Users, BookOpen, Heart, Volume2, Smartphone, Trash2, CheckCircle, X } from "lucide-react";
import { toast } from "sonner";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  time: string;
  isRead: boolean;
  category: string;
}

const NotificationsPreferences = () => {
  // Notification Preferences State
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(false);

  // Category Preferences
  const [ritualReminders, setRitualReminders] = useState(true);
  const [familyUpdates, setFamilyUpdates] = useState(true);
  const [communityActivity, setCommunityActivity] = useState(true);
  const [newMessages, setNewMessages] = useState(true);
  const [serviceBookings, setServiceBookings] = useState(true);
  const [culturalEvents, setCulturalEvents] = useState(true);
  const [systemUpdates, setSystemUpdates] = useState(false);

  // Sound Preferences
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);

  // Recent Notifications
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      title: "Upcoming Ritual Reminder",
      message: "You have a Diwali puja scheduled for tomorrow at 10:00 AM",
      type: "info",
      time: "2 hours ago",
      isRead: false,
      category: "Rituals"
    },
    {
      id: "2",
      title: "New Family Member Added",
      message: "Priya Sharma was added to your family tree by Amit Sharma",
      type: "success",
      time: "5 hours ago",
      isRead: false,
      category: "Family"
    },
    {
      id: "3",
      title: "Community Post Liked",
      message: "Your post 'Traditional Family Recipes' received 25 likes",
      type: "info",
      time: "1 day ago",
      isRead: true,
      category: "Community"
    },
    {
      id: "4",
      title: "Booking Confirmed",
      message: "Your ritual booking with Pandit Rajesh Kumar is confirmed for Nov 15",
      type: "success",
      time: "2 days ago",
      isRead: true,
      category: "Bookings"
    },
    {
      id: "5",
      title: "Cultural Festival Alert",
      message: "Navaratri celebrations starting in 3 days - Join our community event",
      type: "warning",
      time: "3 days ago",
      isRead: false,
      category: "Events"
    }
  ]);

  const handleSavePreferences = () => {
    toast.success("Notification preferences saved successfully!");
  };

  const handleMarkAsRead = (id: string) => {
    setNotifications(notifications.map(n =>
      n.id === id ? { ...n, isRead: true } : n
    ));
    toast.success("Marked as read");
  };

  const handleMarkAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    toast.success("All notifications marked as read");
  };

  const handleDeleteNotification = (id: string) => {
    setNotifications(notifications.filter(n => n.id !== id));
    toast.success("Notification deleted");
  };

  const handleClearAll = () => {
    if (confirm("Are you sure you want to clear all notifications?")) {
      setNotifications([]);
      toast.success("All notifications cleared");
    }
  };

  const getNotificationIcon = (category: string) => {
    const icons: Record<string, any> = {
      "Rituals": Calendar,
      "Family": Users,
      "Community": MessageSquare,
      "Bookings": BookOpen,
      "Events": Heart
    };
    const Icon = icons[category] || Bell;
    return <Icon className="h-4 w-4" />;
  };

  const getNotificationBadgeColor = (type: string) => {
    const colors: Record<string, string> = {
      "info": "bg-blue-100 text-blue-700",
      "success": "bg-green-100 text-green-700",
      "warning": "bg-yellow-100 text-yellow-700",
      "error": "bg-red-100 text-red-700"
    };
    return colors[type] || "bg-gray-100 text-gray-700";
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Notifications & Preferences</h1>
          <p className="text-muted-foreground">
            Manage your notification settings and view recent alerts
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Preferences */}
          <div className="lg:col-span-1 space-y-6">
            {/* Notification Channels */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Notification Channels</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                    <Label htmlFor="email" className="cursor-pointer">Email</Label>
                  </div>
                  <Switch
                    id="email"
                    checked={emailNotifications}
                    onCheckedChange={setEmailNotifications}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Bell className="h-5 w-5 text-muted-foreground" />
                    <Label htmlFor="push" className="cursor-pointer">Push Notifications</Label>
                  </div>
                  <Switch
                    id="push"
                    checked={pushNotifications}
                    onCheckedChange={setPushNotifications}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Smartphone className="h-5 w-5 text-muted-foreground" />
                    <Label htmlFor="sms" className="cursor-pointer">SMS</Label>
                  </div>
                  <Switch
                    id="sms"
                    checked={smsNotifications}
                    onCheckedChange={setSmsNotifications}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Notification Categories */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Notification Categories</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="rituals" className="cursor-pointer">Ritual Reminders</Label>
                  <Switch
                    id="rituals"
                    checked={ritualReminders}
                    onCheckedChange={setRitualReminders}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <Label htmlFor="family" className="cursor-pointer">Family Updates</Label>
                  <Switch
                    id="family"
                    checked={familyUpdates}
                    onCheckedChange={setFamilyUpdates}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <Label htmlFor="community" className="cursor-pointer">Community Activity</Label>
                  <Switch
                    id="community"
                    checked={communityActivity}
                    onCheckedChange={setCommunityActivity}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <Label htmlFor="messages" className="cursor-pointer">New Messages</Label>
                  <Switch
                    id="messages"
                    checked={newMessages}
                    onCheckedChange={setNewMessages}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <Label htmlFor="bookings" className="cursor-pointer">Service Bookings</Label>
                  <Switch
                    id="bookings"
                    checked={serviceBookings}
                    onCheckedChange={setServiceBookings}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <Label htmlFor="events" className="cursor-pointer">Cultural Events</Label>
                  <Switch
                    id="events"
                    checked={culturalEvents}
                    onCheckedChange={setCulturalEvents}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <Label htmlFor="system" className="cursor-pointer">System Updates</Label>
                  <Switch
                    id="system"
                    checked={systemUpdates}
                    onCheckedChange={setSystemUpdates}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Sound & Vibration */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Sound & Vibration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Volume2 className="h-5 w-5 text-muted-foreground" />
                    <Label htmlFor="sound" className="cursor-pointer">Notification Sound</Label>
                  </div>
                  <Switch
                    id="sound"
                    checked={soundEnabled}
                    onCheckedChange={setSoundEnabled}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Smartphone className="h-5 w-5 text-muted-foreground" />
                    <Label htmlFor="vibration" className="cursor-pointer">Vibration</Label>
                  </div>
                  <Switch
                    id="vibration"
                    checked={vibrationEnabled}
                    onCheckedChange={setVibrationEnabled}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Save Button */}
            <Button className="w-full" onClick={handleSavePreferences}>
              Save Preferences
            </Button>
          </div>

          {/* Right Column - Notifications */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Recent Notifications</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {unreadCount > 0 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleMarkAllAsRead}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Mark all read
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleClearAll}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Clear all
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {notifications.length > 0 ? (
                  <div className="space-y-3">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`p-4 rounded-lg border transition-colors ${
                          notification.isRead
                            ? "bg-background border-border"
                            : "bg-primary/5 border-primary/20"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 flex-1">
                            <div className={`p-2 rounded-lg ${getNotificationBadgeColor(notification.type)}`}>
                              {getNotificationIcon(notification.category)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-semibold text-sm">{notification.title}</h4>
                                {!notification.isRead && (
                                  <Badge variant="default" className="text-xs">New</Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">
                                {notification.message}
                              </p>
                              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                <span>{notification.time}</span>
                                <Badge variant="outline" className="text-xs">
                                  {notification.category}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            {!notification.isRead && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleMarkAsRead(notification.id)}
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-red-500 hover:text-red-600"
                              onClick={() => handleDeleteNotification(notification.id)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-semibold text-lg mb-2">No notifications</h3>
                    <p className="text-muted-foreground">
                      You're all caught up! Check back later for updates.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationsPreferences;
