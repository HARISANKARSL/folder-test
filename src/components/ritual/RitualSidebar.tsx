import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Flame, Sparkles, Compass, Heart, BookOpen, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface RitualSidebarProps {
  onLightDiya?: () => void;
  onStartChallenge?: () => void;
  onExploreTemples?: () => void;
  onCheckGotra?: () => void;
  onWriteJournal?: () => void;
}

export const RitualSidebar: React.FC<RitualSidebarProps> = ({
  onLightDiya,
  onStartChallenge,
  onExploreTemples,
  onCheckGotra,
  onWriteJournal,
}) => {
  return (
    <div className="w-full space-y-5 p-4 rounded-2xl">
      {/* Daily Panchangam */}
      <Card className="overflow-hidden shadow-lg border-0">
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Calendar className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h3 className="font-semibold text-base">Daily Panchangam</h3>
              <p className="text-sm text-muted-foreground">Kartik Shukla Chaturthi</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground block">Today</span>
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-orange-500" />
                  <span className="text-sm font-medium">6:28 AM</span>
                </div>
              </div>
              <div className="space-y-1 text-right">
                <span className="text-sm font-semibold text-accent">Shukla Chaturthi</span>
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-orange-500" />
                  <span className="text-sm font-medium">5:42 PM</span>
                </div>
              </div>
            </div>

            <div className="bg-accent/5 border border-secondary rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-4 h-4 rounded-full border-2 border-accent flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-accent"></div>
                </div>
                <span className="text-sm font-semibold text-accent">Rahukalam</span>
              </div>
              <div className="text-sm text-accent font-medium ml-6">10:30 AM - 12:00 PM</div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div>
                <span className="text-xs text-muted-foreground block mb-1">Nakshatra</span>
                <p className="font-semibold text-sm">Mrigashira</p>
              </div>
              <div>
                <span className="text-xs text-muted-foreground block mb-1">Yoga</span>
                <p className="font-semibold text-sm">Siddha</p>
              </div>
            </div>
          </div>

          <Button variant="link" className="w-full text-accent text-sm h-auto p-0 border border-neutral-200 rounded-full p-2 hover:no-underline justify-center">
            <BookOpen className="w-4 h-4 mr-2" />
            View Full Panchangam
          </Button>
        </div>
      </Card>

      {/* Quick Actions */}
      <Card className="overflow-hidden shadow-lg border-0">
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h3 className="font-semibold text-base">Quick Actions</h3>
              <p className="text-sm text-muted-foreground">Start your spiritual journey</p>
            </div>
          </div>

          <div className="space-y-2">
            <button
              className="w-full flex items-center justify-between py-3 px-0 hover:bg-gray-50 rounded-lg transition-colors text-left group"
              onClick={onLightDiya}
            >
              <div className="flex items-center gap-3">
                <Flame className="w-5 h-5 text-orange-500 flex-shrink-0" />
                <span className="text-sm font-medium">Light a Diya</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>

            <button
              className="w-full flex items-center justify-between py-3 px-0 hover:bg-gray-50 rounded-lg transition-colors text-left group"
              onClick={onStartChallenge}
            >
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-purple-600 flex-shrink-0" />
                <span className="text-sm font-medium">Start Challenge</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>

            <button
              className="w-full flex items-center justify-between py-3 px-0 hover:bg-gray-50 rounded-lg transition-colors text-left group"
              onClick={onExploreTemples}
            >
              <div className="flex items-center gap-3">
                <Compass className="w-5 h-5 text-blue-600 flex-shrink-0" />
                <span className="text-sm font-medium">Explore Temples</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>

            <button
              className="w-full flex items-center justify-between py-3 px-0 hover:bg-gray-50 rounded-lg transition-colors text-left group"
              onClick={onCheckGotra}
            >
              <div className="flex items-center gap-3">
                <Heart className="w-5 h-5 text-pink-500 flex-shrink-0" />
                <span className="text-sm font-medium">Check Gotra Match</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>

            <button
              className="w-full flex items-center justify-between py-3 px-0 hover:bg-gray-50 rounded-lg transition-colors text-left group"
              onClick={onWriteJournal}
            >
              <div className="flex items-center gap-3">
                <BookOpen className="w-5 h-5 text-green-600 flex-shrink-0" />
                <span className="text-sm font-medium">Write in Journal</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>
      </Card>

      {/* Spiritual Challenges */}
      <Card className="overflow-hidden shadow-sm border-0">
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-base">Spiritual Challenges</h3>
              <p className="text-sm text-muted-foreground">50 points earned</p>
            </div>
          </div>

          <div className="space-y-2">
            {/* Challenge 1 */}
            <div className="p-3 rounded-lg bg-accent/10 border border-accent/20">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-accent" />
                  <h4 className="text-sm font-medium">Light Morning Diya</h4>
                </div>
                <Badge variant="secondary" className="bg-primary/10 text-primary text-xs">70 pts</Badge>
              </div>
              <p className="text-xs text-muted-foreground">7 days streak</p>
            </div>

            {/* Challenge 2 */}
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <h4 className="text-sm font-medium">Chant Gayatri Mantra</h4>
                </div>
                <Badge variant="secondary" className="bg-primary/10 text-primary text-xs">100 pts</Badge>
              </div>
              <p className="text-xs text-muted-foreground">108 times daily</p>
            </div>

            {/* Challenge 3 */}
            <div className="p-3 rounded-lg bg-secondary/10 border border-secondary/20">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-secondary" />
                  <h4 className="text-sm font-medium">Read Bhagavad Gita</h4>
                </div>
                <Badge variant="secondary" className="bg-secondary/10 text-secondary text-xs">50 pts</Badge>
              </div>
              <p className="text-xs text-muted-foreground">1 chapter daily</p>
            </div>
          </div>

          <Button variant="link" className="w-full text-primary text-xs h-auto p-0 hover:no-underline">
            View All Challenges
          </Button>
        </div>
      </Card>

      {/* Cultural Heroes */}
      <Card className="overflow-hidden shadow-sm border-0">
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h3 className="font-semibold text-base">Cultural Heroes</h3>
              <p className="text-sm text-muted-foreground">Legends of your heritage</p>
            </div>
          </div>

          <div className="space-y-3">
            {/* Hero Card */}
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex-shrink-0 overflow-hidden">
                <img
                  src={`${import.meta.env.BASE_URL}pu-uploads/0c5b42e2-105e-442a-88c3-b870d3572f65.png`}
                  alt="Maharana Pratap"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold">Maharana Pratap</h4>
                <p className="text-xs text-muted-foreground mb-2">The Pride of Mewar</p>
                <div className="flex gap-2">
                  <Badge variant="outline" className="text-xs border-accent/30 text-accent">Rajasthan</Badge>
                  <Badge variant="outline" className="text-xs border-accent/30 text-accent">Valor & Honor</Badge>
                </div>
              </div>
            </div>

            <Button variant="link" className="w-full text-primary text-xs h-auto p-0 hover:no-underline">
              <BookOpen className="w-3 h-3 mr-1" />
              Read Full Story
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default RitualSidebar;
