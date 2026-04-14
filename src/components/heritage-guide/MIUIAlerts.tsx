import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Bell, AlertCircle, Calendar, Clock, Users, Settings, Filter } from 'lucide-react';
import { MIUICard, MIUICardHeader, MIUICardContent, MIUICardActions, MIUIIconContainer } from '@/components/dashboard/MIUICard';
import ResponsiveGrid from '@/components/ui/ResponsiveGrid';

const MIUIAlerts = () => {
  const [alertSettings, setAlertSettings] = useState({
    newBookings: true,
    paymentReminders: true,
    festivalAlerts: true,
    clientBirthdays: false,
    ritualReminders: true,
    bahiUpdates: true
  });

  const activeAlerts = [
    {
      id: 1,
      type: "booking",
      title: "New Booking Request",
      message: "Anita Sharma has requested Griha Pravesh ceremony for tomorrow",
      time: "2 hours ago",
      priority: "high",
      actionRequired: true
    },
    {
      id: 2,
      type: "payment",
      title: "Payment Overdue",
      message: "Sunita Devi's payment for Havan ceremony is 3 days overdue",
      time: "1 day ago",
      priority: "medium",
      actionRequired: true
    },
    {
      id: 3,
      type: "festival",
      title: "Upcoming Festival",
      message: "Makar Sankranti is in 3 days - prepare for increased bookings",
      time: "3 hours ago",
      priority: "low",
      actionRequired: false
    },
    {
      id: 4,
      type: "reminder",
      title: "Ritual Reminder",
      message: "Pitru Paksha ceremony with Raj Kumar Gupta starts in 1 hour",
      time: "30 minutes ago",
      priority: "high",
      actionRequired: false
    },
    {
      id: 5,
      type: "bahi",
      title: "Bahi Update",
      message: "New pages added to Dashashwamedh Bahi 1978",
      time: "5 hours ago",
      priority: "low",
      actionRequired: false
    }
  ];

  const upcomingEvents = [
    {
      event: "Makar Sankranti",
      date: "2024-01-28",
      expectedBookings: "5-8 rituals",
      preparation: "Stock incense, flowers"
    },
    {
      event: "Basant Panchami",
      date: "2024-02-05",
      expectedBookings: "3-5 rituals",
      preparation: "Yellow flowers, sweets"
    },
    {
      event: "Maha Shivratri",
      date: "2024-02-18",
      expectedBookings: "8-12 rituals",
      preparation: "Rudraksha, bilva leaves"
    }
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-destructive/10 text-destructive-foreground border-destructive/30';
      case 'medium':
        return 'bg-warning/10 text-warning-foreground border-warning/30';
      case 'low':
        return 'bg-[#468b78]/10 text-accent-foreground border-accent/30';
      default:
        return 'bg-secondary/30 text-foreground border-border';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'booking':
        return <Calendar className="h-4 w-4" />;
      case 'payment':
        return <AlertCircle className="h-4 w-4" />;
      case 'festival':
        return <Bell className="h-4 w-4" />;
      case 'reminder':
        return <Clock className="h-4 w-4" />;
      case 'bahi':
        return <Users className="h-4 w-4" />;
      default:
        return <Bell className="h-4 w-4" />;
    }
  };

  const getPriorityIconVariant = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'warning';
      case 'medium':
        return 'accent';
      case 'low':
        return 'primary';
      default:
        return 'primary';
    }
  };

  const AlertCard = ({ alert }: any) => (
    <MIUICard variant="filled" interactive>
      <MIUICardHeader>
        <MIUIIconContainer variant={getPriorityIconVariant(alert.priority)}>
          {getTypeIcon(alert.type)}
        </MIUIIconContainer>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-sm sm:text-base truncate">{alert.title}</h4>
          <p className="text-xs text-muted-foreground">{alert.time}</p>
        </div>
        <Badge className={`${getPriorityColor(alert.priority)} border text-xs`}>
          {alert.priority}
        </Badge>
      </MIUICardHeader>

      <MIUICardContent>
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{alert.message}</p>
      </MIUICardContent>

      {alert.actionRequired && (
        <MIUICardActions>
          <Button size="sm" className="flex-1">Take Action</Button>
          <Button size="sm" variant="outline" className="flex-1">Dismiss</Button>
        </MIUICardActions>
      )}
    </MIUICard>
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <MIUICard variant="filled">
        <MIUICardHeader>
          <MIUIIconContainer>
            <Bell className="h-6 w-6" />
          </MIUIIconContainer>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold">Alerts & Notifications</h2>
            <p className="text-sm text-muted-foreground">Stay updated with important events and reminders</p>
          </div>
        </MIUICardHeader>
        <MIUICardActions>
          <Button variant="outline" className="flex-1 sm:flex-none">
            <Filter className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Filter</span>
          </Button>
          <Button variant="outline" className="flex-1 sm:flex-none">
            <Settings className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Settings</span>
          </Button>
        </MIUICardActions>
      </MIUICard>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 lg:gap-6">
        {/* Main Alerts */}
        <div className="lg:col-span-3 space-y-4 sm:space-y-6">
          <MIUICard variant="filled">
            <MIUICardHeader>
              <MIUIIconContainer variant="primary">
                <Bell className="h-5 w-5" />
              </MIUIIconContainer>
              <div>
                <h3 className="text-lg font-semibold">Active Alerts</h3>
                <p className="text-sm text-muted-foreground">{activeAlerts.length} notifications</p>
              </div>
            </MIUICardHeader>
            <MIUICardContent>
              <ResponsiveGrid cols={{ default: 1, md: 2 }} gap="md">
                {activeAlerts.map((alert) => (
                  <AlertCard key={alert.id} alert={alert} />
                ))}
              </ResponsiveGrid>
            </MIUICardContent>
          </MIUICard>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Alert Settings */}
          <MIUICard variant="filled">
            <MIUICardHeader>
              <MIUIIconContainer variant="accent">
                <Settings className="h-4 w-4" />
              </MIUIIconContainer>
              <div>
                <h3 className="text-base font-semibold">Notification Settings</h3>
              </div>
            </MIUICardHeader>
            <MIUICardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm">New Bookings</p>
                    <p className="text-xs text-muted-foreground">Get notified of booking requests</p>
                  </div>
                  <Switch 
                    checked={alertSettings.newBookings}
                    onCheckedChange={(checked) => 
                      setAlertSettings(prev => ({...prev, newBookings: checked}))
                    }
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm">Payment Reminders</p>
                    <p className="text-xs text-muted-foreground">Overdue payment alerts</p>
                  </div>
                  <Switch 
                    checked={alertSettings.paymentReminders}
                    onCheckedChange={(checked) => 
                      setAlertSettings(prev => ({...prev, paymentReminders: checked}))
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm">Festival Alerts</p>
                    <p className="text-xs text-muted-foreground">Upcoming festival notifications</p>
                  </div>
                  <Switch 
                    checked={alertSettings.festivalAlerts}
                    onCheckedChange={(checked) => 
                      setAlertSettings(prev => ({...prev, festivalAlerts: checked}))
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm">Ritual Reminders</p>
                    <p className="text-xs text-muted-foreground">Upcoming ceremony alerts</p>
                  </div>
                  <Switch 
                    checked={alertSettings.ritualReminders}
                    onCheckedChange={(checked) => 
                      setAlertSettings(prev => ({...prev, ritualReminders: checked}))
                    }
                  />
                </div>
              </div>
            </MIUICardContent>
          </MIUICard>

          {/* Upcoming Festivals */}
          <MIUICard variant="filled">
            <MIUICardHeader>
              <MIUIIconContainer variant="success">
                <Calendar className="h-4 w-4" />
              </MIUIIconContainer>
              <div>
                <h3 className="text-base font-semibold">Upcoming Festivals</h3>
              </div>
            </MIUICardHeader>
            <MIUICardContent>
              <div className="space-y-3">
                {upcomingEvents.map((event, index) => (
                  <div key={index} className="border-l-4 border-primary/20 pl-3">
                    <h4 className="font-semibold text-sm">{event.event}</h4>
                    <p className="text-xs text-muted-foreground">{event.date}</p>
                    <p className="text-xs text-muted-foreground">Expected: {event.expectedBookings}</p>
                    <p className="text-xs text-primary">Prep: {event.preparation}</p>
                  </div>
                ))}
              </div>
            </MIUICardContent>
          </MIUICard>

          {/* Quick Stats */}
          <MIUICard variant="filled">
            <MIUICardHeader>
              <MIUIIconContainer variant="warning">
                <AlertCircle className="h-4 w-4" />
              </MIUIIconContainer>
              <div>
                <h3 className="text-base font-semibold">Alert Summary</h3>
              </div>
            </MIUICardHeader>
            <MIUICardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">High Priority</span>
                  <Badge className="bg-destructive/10 text-destructive-foreground border-destructive/30 border">
                    {activeAlerts.filter(a => a.priority === 'high').length}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Action Required</span>
                  <Badge className="bg-warning/10 text-warning-foreground border-warning/30 border">
                    {activeAlerts.filter(a => a.actionRequired).length}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Alerts</span>
                  <Badge variant="secondary">{activeAlerts.length}</Badge>
                </div>
              </div>
            </MIUICardContent>
          </MIUICard>
        </div>
      </div>
    </div>
  );
};

export default MIUIAlerts;