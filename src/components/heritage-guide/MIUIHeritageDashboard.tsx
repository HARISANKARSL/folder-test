import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Calendar, TrendingUp, Users, MapPin, MessageSquare, BarChart3 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useIsMobile } from '@/hooks/use-mobile';
import MIUIStatCard from './components/MIUIStatCard';
import MIUIEngagementCard from './components/MIUIEngagementCard';
import HGWelcomeBanner from './HGWelcomeBanner';
import { documentMasterService } from '@/api/documentMasterService';
import { heritageService } from '@/api/heritageService';
import { usePermissions } from '@/contexts/PermissionsContext';

const MIUIHeritageDashboard = () => {
  const isMobile = useIsMobile();
  const { profileData } = usePermissions();

  // All existing state management - EXACTLY the same
  const [isRitualsTodayOpen, setIsRitualsTodayOpen] = useState(false);
  const [isNewBookingsOpen, setIsNewBookingsOpen] = useState(false);
  const [isThisMonthOpen, setIsThisMonthOpen] = useState(false);
  const [isTotalRecordsOpen, setIsTotalRecordsOpen] = useState(false);
  const [engagementModalOpen, setEngagementModalOpen] = useState(false);
  const [selectedEngagementLevel, setSelectedEngagementLevel] = useState('');
  const [melaSchedulerOpen, setMelaSchedulerOpen] = useState(false);
  const [selectedVillage, setSelectedVillage] = useState('');
  const [bulkReminderOpen, setBulkReminderOpen] = useState(false);
  const [migrationModalOpen, setMigrationModalOpen] = useState(false);
  const [ritualTrendsOpen, setRitualTrendsOpen] = useState(false);

  // Dashboard stats from API
  const [userName, setUserName] = useState<string>('');
  const [booksCount, setBooksCount] = useState<number>(0);
  const [districtsCount, setDistrictsCount] = useState<number>(0);
  const [villagesCount, setVillagesCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);

  // Set user name from context (no API call)
  useEffect(() => {
    if (profileData) {
      const firstName = profileData.firstName || '';
      const lastName = profileData.lastName || '';
      const fullName = [firstName, lastName].filter(Boolean).join(' ').trim();
      setUserName(fullName || profileData.username || 'User');
    }
  }, [profileData]);

  // Fetch dashboard data from APIs
  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {

        // Fetch books count - use q=Processed&fields=status to get all processed bahi books
        const booksResponse: any = await documentMasterService.searchDocuments({
          q: 'Processed',
          fields: 'status',
          feature: 'bahi',
          limit: 1,
          page: 1
        });
        if (booksResponse.success) {
          // Check both response.pagination and response.data.pagination
          const total = booksResponse.pagination?.total || booksResponse.data?.pagination?.total || 0;
          setBooksCount(total);
        }

        // Fetch districts count - response spreads data at top level
        const districtsResponse: any = await heritageService.searchDistricts({});
        if (districtsResponse.success) {
          // Check results array length or pagination total
          const total = districtsResponse.pagination?.total ||
                       districtsResponse.results?.length ||
                       districtsResponse.data?.pagination?.total || 0;
          setDistrictsCount(total);
        }

        // Fetch villages count - response spreads data at top level
        const villagesResponse: any = await heritageService.searchVillages({});
        if (villagesResponse.success) {
          // Check results array length or pagination total
          const total = villagesResponse.pagination?.total ||
                       villagesResponse.results?.length ||
                       villagesResponse.data?.pagination?.total || 0;
          setVillagesCount(total);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Sample data for Pandit Manoj - EXACTLY the same
  const panditData = {
    stats: {
      ritualsToday: 3,
      pendingRequests: 1,
      totalRitualsThisMonth: 21,
      totalRecords: 1025,
      totalVillages: 120,
      totalEarnings: 18000,
      repeatYajmanPercent: 45
    },
    upcomingRituals: [
      { type: "Pitru Paksha", yajman: "Raj Kumar Gupta", time: "6:00 AM", status: "confirmed" },
      { type: "Griha Pravesh", yajman: "Anita Sharma", time: "10:30 AM", status: "pending" },
      { type: "Mundan Ceremony", yajman: "Vikash Singh", time: "4:00 PM", status: "confirmed" }
    ],
    engagement: {
      high: { count: 4, families: [
        { name: "Raj Kumar Gupta", lastRitual: "Pitru Paksha 2023", totalRituals: 6 },
        { name: "Vikash Singh", lastRitual: "Marriage 2023", totalRituals: 4 }
      ]},
      medium: { count: 9, families: [
        { name: "Anita Sharma", lastRitual: "Griha Pravesh 2022", totalRituals: 2 },
        { name: "Pradeep Tiwari", lastRitual: "Havan 2021", totalRituals: 3 }
      ]},
      low: { count: 18, families: [
        { name: "Ramesh Pandey", lastRitual: "Shraddh 2021", totalRituals: 1 },
        { name: "Sunita Devi", lastRitual: "Pooja 2020", totalRituals: 1 }
      ]}
    },
    villages: [
      { name: "Richhra", rituals: 9041, generations: 3 },
      { name: "Siraul", rituals: 5160, generations: 2 },
      { name: "Chitwan", rituals: 3884, generations: 4 },
      { name: "Madanpura", rituals: 2453, generations: 2 },
      { name: "Assi", rituals: 1872, generations: 3 }
    ],
    ritualTrends: [
      { year: '2010', rituals: 48, mostCommon: 'Shraddh' },
      { year: '2015', rituals: 67, mostCommon: 'Marriage' },
      { year: '2020', rituals: 89, mostCommon: 'Shraddh' },
      { year: '2023', rituals: 156, mostCommon: 'Pitru Paksha' }
    ],
    migrations: [
      { family: "Sharma Family", from: "Richhra", to: "Gwalior → Noida", year: "2022", lastRitual: "Online Shraddh" },
      { family: "Gupta Family", from: "Siraul", to: "Delhi", year: "2021", lastRitual: "Marriage Ceremony" }
    ]
  };

  return (
    <div className="space-y-4 lg:space-y-6">

      {/* Welcome Banner */}
      <HGWelcomeBanner
        todayRituals={panditData.stats.ritualsToday}
        thisWeekRituals={panditData.stats.totalRitualsThisMonth}
        pendingRequests={panditData.stats.pendingRequests}
        upcomingFestival="Pitru Paksha"
        daysToFestival={12}
      />

      {/* Main Stats Grid - MIUI Style */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MIUIStatCard
          title="Number of Books"
          value={isLoading ? '...' : booksCount.toString()}
          subtitle="Total bahi books"
          cardType="bahi"
        />
        <MIUIStatCard
          title="Districts"
          value={isLoading ? '...' : districtsCount.toString()}
          subtitle="Total districts"
          cardType="yajman"
        />
        <MIUIStatCard
          title="Villages"
          value={isLoading ? '...' : villagesCount.toString()}
          subtitle="Total villages"
          cardType="yajman"
        />
        <MIUIStatCard
          title="Repeat Yajman"
          value={`${panditData.stats.repeatYajmanPercent}%`}
          subtitle="Returning families"
          cardType="festival"
        />
      </div>

      {/* Yajman Engagement Widget - MIUI Style */}
      <div className="space-y-3 lg:space-y-4">
        {/* <h3 className="text-base lg:text-lg font-semibold text-foreground flex items-center gap-2">
          <Users className="h-4 w-4 lg:h-5 lg:w-5" />
          🧬 Yajman Engagement Insights
        </h3> */}
        {/* <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:gap-4">
          <MIUIEngagementCard 
            level="High" 
            count={panditData.engagement.high.count}
            onClick={() => {
              setSelectedEngagementLevel('high');
              setEngagementModalOpen(true);
            }}
          />
          <MIUIEngagementCard 
            level="Medium" 
            count={panditData.engagement.medium.count}
            onClick={() => {
              setSelectedEngagementLevel('medium');
              setEngagementModalOpen(true);
            }}
          />
          <MIUIEngagementCard 
            level="Low" 
            count={panditData.engagement.low.count}
            onClick={() => {
              setSelectedEngagementLevel('low');
              setEngagementModalOpen(true);
            }}
          />
        </div> */}
      </div>

      {/* Top Villages + Enhanced Festival Widget - MIUI Style */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        <Card className="relative  rounded-xl">
          <CardHeader className="p-4 pb-3">
            <CardTitle className="text-sm lg:text-base font-medium text-foreground flex items-center gap-2">
               Top Villages Analytics
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className={`${isMobile ? 'h-40' : 'h-48'}`}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={panditData.villages.slice(0, 3)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="name" 
                    fontSize={isMobile ? 10 : 12}
                    interval={0}
                    angle={isMobile ? -45 : 0}
                    textAnchor={isMobile ? 'end' : 'middle'}
                    height={isMobile ? 60 : 30}
                  />
                  <YAxis fontSize={isMobile ? 10 : 12} />
                  <Tooltip 
                    formatter={(value: any, name: string) => [
                      `${value} rituals`, 
                      'Total Rituals'
                    ]}
                    labelFormatter={(label) => `Village: ${label}`}
                  />
                  <Bar 
                    dataKey="rituals" 
                    fill="#468b78" 
                    radius={[4, 4, 0, 0]}
                    onClick={(data) => {
                      setSelectedVillage(data.name);
                      setMelaSchedulerOpen(true);
                    }}
                    style={{ cursor: 'pointer' }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {isMobile ? "Tap village to schedule mela" : "Click a village to schedule a mela"}
            </p>
          </CardContent>
        </Card>

        <Card className="relative  rounded-xl">
          <CardHeader className="p-4 pb-3">
            <CardTitle className="text-sm lg:text-base font-medium text-foreground flex items-center gap-2">
              Festival Season Readiness
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-center space-y-3">
              <p className="text-2xl lg:text-3xl font-bold text-[#468b78]">12 days</p>
              <p className="text-base lg:text-lg font-medium text-foreground">Pitru Paksha</p>
              <p className="text-xs lg:text-sm text-muted-foreground">
                {isMobile ? "45 families booked last year" : "45 families booked during Pitru Paksha last year"}
              </p>
              <Button 
                onClick={() => setBulkReminderOpen(true)}
                size={isMobile ? "sm" : "default"}
                className="w-full  hover:bg-[#468b78]/90 bg-[#468b78] text-accent-foreground mt-3"
              >
                {isMobile ? "Send Reminder to 5 families" : "Send Bulk Reminder to 5 families"}
              </Button>
              <Badge className="bg-[#468b78]/20 text-accent border-accent/30 text-xs">
                Festival Alert
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ritual Trends Chart - Full Width - MIUI Style */}
      <Card className="relative rounded-xl">
        <CardHeader className="flex flex-row items-center justify-between p-4">
          <CardTitle className="flex items-center gap-2 text-base lg:text-lg">
            <BarChart3 className="h-4 w-4 lg:h-5 lg:w-5" />
             Ritual Trends Over Time
          </CardTitle>
          <Button variant="outline" size="sm" onClick={() => setRitualTrendsOpen(true)}>
            Details
          </Button>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className={`${isMobile ? 'h-48' : 'h-64'}`}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={panditData.ritualTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" fontSize={isMobile ? 10 : 12} />
                <YAxis fontSize={isMobile ? 10 : 12} />
                <Tooltip 
                  formatter={(value: any, name: string) => [`${value} rituals`, 'Total Rituals']}
                  labelFormatter={(label) => `Year: ${label}`}
                />
                <Line 
                  type="monotone" 
                  dataKey="rituals" 
                  stroke="#468b78" 
                  strokeWidth={3}
                  dot={{ fill: '#468b78', strokeWidth: 2, r: isMobile ? 4 : 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Additional Dashboard Widgets - MIUI Style */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        {/* Repeat Yajman Activity */}
        {/* <Card className="relative  rounded-xl">
          <CardHeader className="p-4 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
               Top Repeat Yajmans
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">Raj Kumar Gupta</p>
                  <p className="text-xs text-muted-foreground">Pitru Paksha (3x)</p>
                </div>
                <Badge className="bg-primary/20 text-primary border-primary/30 text-xs flex-shrink-0">
                  Regular
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">Anita Sharma</p>
                  <p className="text-xs text-muted-foreground">Griha Pravesh (2x)</p>
                </div>
                <Badge className="bg-success/20 text-success-foreground border-success/30 text-xs flex-shrink-0">
                  Active
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">Vikash Singh</p>
                  <p className="text-xs text-muted-foreground">Various (4x)</p>
                </div>
                <Badge className="bg-[#468b78]/20 text-accent border-accent/30 text-xs flex-shrink-0">
                  Loyal
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card> */}

        {/* Quick Access: My Bahis */}
        {/* <Card className="relative  rounded-xl">
          <CardHeader className="p-4 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
               Recently Used Bahis
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">Dashashwamedh Vol-1</p>
                  <p className="text-xs text-muted-foreground">12 pages linked</p>
                </div>
                <Badge className="bg-success/20 text-success-foreground border-success/30 text-xs flex-shrink-0">
                  Active
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">Manikarnika 1978</p>
                  <p className="text-xs text-muted-foreground">8 pages linked</p>
                </div>
                <Badge className="bg-primary/20 text-primary border-primary/30 text-xs flex-shrink-0">
                  Recent
                </Badge>
              </div>
              <Button
                className="w-full mt-4"
                variant="outline"
                size="sm"
              >
                View All Bahis
              </Button>
            </div>
          </CardContent>
        </Card> */}

        {/* Festival Reminder */}
        {/* <Card className="relative  rounded-xl">
          <CardHeader className="p-4 pb-3">
            <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
              Upcoming Festival
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-center space-y-2">
              <p className="text-xl lg:text-2xl font-bold text-accent">12 days</p>
              <p className="text-sm font-medium text-foreground">Pitru Paksha</p>
              <p className="text-xs text-muted-foreground">
                {isMobile ? "Prepare for high-volume" : "Prepare for high-volume period"}
              </p>
              <Badge className="bg-[#468b78]/20 text-accent border-accent/30 text-xs mt-2">
                Festival Alert
              </Badge>
            </div>
          </CardContent>
        </Card> */}
      </div>

      {/* All existing modals and dialogs - EXACTLY the same functionality */}
      {/* Rituals Today Modal */}
      <Dialog open={isRitualsTodayOpen} onOpenChange={setIsRitualsTodayOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>⏰ Today's Rituals</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {panditData.upcomingRituals.map((ritual, index) => (
              <div key={index} className="flex justify-between items-center p-3 border rounded-lg">
                <div>
                  <p className="font-medium">{ritual.type}</p>
                  <p className="text-sm text-muted-foreground">{ritual.yajman} • {ritual.time}</p>
                </div>
                <Badge variant={ritual.status === 'confirmed' ? 'default' : 'secondary'}>
                  {ritual.status}
                </Badge>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* New Bookings Modal */}
      <Dialog open={isNewBookingsOpen} onOpenChange={setIsNewBookingsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>📖 New Bookings</DialogTitle>
          </DialogHeader>
          <div className="p-4 border rounded-lg">
            <p className="font-medium">Griha Pravesh</p>
            <p className="text-sm text-muted-foreground">Anita Sharma • Tomorrow 10:30 AM</p>
            <div className="flex gap-2 mt-3">
              <Button size="sm">Confirm</Button>
              <Button variant="outline" size="sm">Reschedule</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* This Month Modal */}
      <Dialog open={isThisMonthOpen} onOpenChange={setIsThisMonthOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>🧘 This Month's Summary</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Total Rituals:</span>
              <span className="font-medium">{panditData.stats.totalRitualsThisMonth}</span>
            </div>
            <div className="flex justify-between">
              <span>Growth:</span>
              <span className="font-medium text-success">+23%</span>
            </div>
            <div className="flex justify-between">
              <span>Most Common:</span>
              <span className="font-medium">Pitru Paksha</span>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Total Records Modal */}
      <Dialog open={isTotalRecordsOpen} onOpenChange={setIsTotalRecordsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>📊 Total Records Overview</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Total Records:</span>
              <span className="font-medium">{panditData.stats.totalRecords.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Villages:</span>
              <span className="font-medium">{panditData.stats.totalVillages}</span>
            </div>
            <div className="flex justify-between">
              <span>Average per Village:</span>
              <span className="font-medium">{Math.round(panditData.stats.totalRecords / panditData.stats.totalVillages)}</span>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Engagement Modal */}
      <Dialog open={engagementModalOpen} onOpenChange={setEngagementModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>🧬 {selectedEngagementLevel} Engagement Families</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {selectedEngagementLevel && panditData.engagement[selectedEngagementLevel as keyof typeof panditData.engagement]?.families.map((family, index) => (
              <div key={index} className="flex justify-between items-center p-3 border rounded-lg">
                <div>
                  <p className="font-medium">{family.name}</p>
                  <p className="text-sm text-muted-foreground">{family.lastRitual} • {family.totalRituals} total rituals</p>
                </div>
                <Button size="sm" variant="outline">Contact</Button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Mela Scheduler Modal */}
      <Dialog open={melaSchedulerOpen} onOpenChange={setMelaSchedulerOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>🏘️ Plan Village Mela - {selectedVillage}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p>Schedule a community gathering for {selectedVillage || 'selected village'}</p>
            <div className="space-y-2">
              <Button className="w-full" size="sm">Schedule for Next Festival</Button>
              <Button variant="outline" className="w-full" size="sm">View Village Details</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk Reminder Modal */}
      <Dialog open={bulkReminderOpen} onOpenChange={setBulkReminderOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>📱 Send Bulk Reminder</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p>Send Pitru Paksha reminders to eligible families</p>
            <div className="space-y-2">
              <Button className="w-full" size="sm">Send to 5 families</Button>
              <Button variant="outline" className="w-full" size="sm">Customize Message</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Migration Modal */}
      <Dialog open={migrationModalOpen} onOpenChange={setMigrationModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>🌍 Family Migration Tracking</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {panditData.migrations.map((migration, index) => (
              <div key={index} className="p-3 border rounded-lg">
                <p className="font-medium">{migration.family}</p>
                <p className="text-sm text-muted-foreground">{migration.from} → {migration.to} ({migration.year})</p>
                <p className="text-xs text-muted-foreground">Last ritual: {migration.lastRitual}</p>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Ritual Trends Modal */}
      <Dialog open={ritualTrendsOpen} onOpenChange={setRitualTrendsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>📈 Detailed Ritual Trends</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {panditData.ritualTrends.map((trend, index) => (
              <div key={index} className="flex justify-between items-center p-3 border rounded-lg">
                <div>
                  <p className="font-medium">{trend.year}</p>
                  <p className="text-sm text-muted-foreground">Most common: {trend.mostCommon}</p>
                </div>
                <span className="font-medium">{trend.rituals} rituals</span>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MIUIHeritageDashboard;