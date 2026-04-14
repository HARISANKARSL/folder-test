import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "lucide-react";
// Sample panchangam data - static placeholder
const SAMPLE_PANCHANGAM_DATA: any = {
  date: new Date().toISOString().split('T')[0],
  tithi: "Purnima",
  nakshatra: "Rohini",
  yoga: "Siddhi",
  karana: "Bava",
  sunrise: "06:15 AM",
  sunset: "06:45 PM",
  moonrise: "07:30 PM",
  moonset: "06:00 AM",
  rahuKaal: "07:30 AM - 09:00 AM",
  gulikaKaal: "03:00 PM - 04:30 PM",
  yamagandam: "12:00 PM - 01:30 PM",
  auspiciousTime: ["09:00 AM - 10:30 AM", "02:00 PM - 03:30 PM"],
  festivals: [],
  events: []
};

interface PanchangamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBookRitual: (context: 'ritual' | 'pilgrimage', packageId?: string) => void;
}

export const PanchangamModal: React.FC<PanchangamModalProps> = ({
  isOpen,
  onClose,
  onBookRitual
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-background rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b flex items-center justify-between">
          <h3 className="text-2xl font-bold flex items-center gap-2">
            <Calendar className="h-6 w-6 text-spiritual" />
            📅 Complete Panchangam
          </h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            ✕
          </Button>
        </div>

        <div className="p-6 space-y-6">
          {/* Date Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  📅 Date Information
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium">Gregorian:</span>
                    <span>{SAMPLE_PANCHANGAM_DATA.gregorianDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Hindu Calendar:</span>
                    <span className="text-spiritual">{SAMPLE_PANCHANGAM_DATA.hinduDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Tithi:</span>
                    <span>{SAMPLE_PANCHANGAM_DATA.tithi}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  🌟 Celestial Details
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium">Nakshatra:</span>
                    <span>{SAMPLE_PANCHANGAM_DATA.nakshatra}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Yoga:</span>
                    <span>{SAMPLE_PANCHANGAM_DATA.yoga}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Moon Phase:</span>
                    <span>{SAMPLE_PANCHANGAM_DATA.moonPhase}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Time Information */}
          <Card>
            <CardContent className="p-4">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                🕒 Important Timings
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded border border-yellow-200 dark:border-yellow-800">
                  <div className="font-medium text-yellow-800 dark:text-yellow-200">Sunrise</div>
                  <div className="text-yellow-600 dark:text-yellow-400">{SAMPLE_PANCHANGAM_DATA.sunrise}</div>
                </div>
                <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded border border-red-200 dark:border-red-800">
                  <div className="font-medium text-red-800 dark:text-red-200">Rahukalam</div>
                  <div className="text-red-600 dark:text-red-400">{SAMPLE_PANCHANGAM_DATA.rahukalam}</div>
                </div>
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
                  <div className="font-medium text-blue-800 dark:text-blue-200">Sunset</div>
                  <div className="text-blue-600 dark:text-blue-400">{SAMPLE_PANCHANGAM_DATA.sunset}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Choghadiya */}
          <Card>
            <CardContent className="p-4">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                ⏰ Choghadiya (Time Periods)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                {SAMPLE_PANCHANGAM_DATA.choghadiya.map((period, index) => (
                  <div
                    key={index}
                    className={`p-2 rounded border ${
                      period.type === 'excellent' ? 'bg-green-100 dark:bg-green-900/20 border-green-300 dark:border-green-700' :
                      period.type === 'good' ? 'bg-blue-100 dark:bg-blue-900/20 border-blue-300 dark:border-blue-700' :
                      period.type === 'neutral' ? 'bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-600' :
                      'bg-red-100 dark:bg-red-900/20 border-red-300 dark:border-red-700'
                    }`}
                  >
                    <div className="font-medium">{period.time}</div>
                    <div className="font-semibold">{period.period}</div>
                    <div className="text-muted-foreground">{period.activity}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Dos and Don'ts */}
          <Card>
            <CardContent className="p-4">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                📋 Dos and Don'ts for Today
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h5 className="text-green-600 dark:text-green-400 font-medium mb-2">✅ Recommended</h5>
                  <ul className="space-y-1 text-sm">
                    {SAMPLE_PANCHANGAM_DATA.dosAndDonts.filter(item => item.startsWith('✅')).map((item, index) => (
                      <li key={index} className="text-green-700 dark:text-green-300">{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h5 className="text-red-600 dark:text-red-400 font-medium mb-2">❌ Avoid</h5>
                  <ul className="space-y-1 text-sm">
                    {SAMPLE_PANCHANGAM_DATA.dosAndDonts.filter(item => item.startsWith('❌')).map((item, index) => (
                      <li key={index} className="text-red-700 dark:text-red-300">{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Personalized Recommendations */}
          <Card className="relative widget-gradient-border">
            <CardContent className="p-4">
              <h4 className="font-semibold mb-3 flex items-center gap-2 text-cultural">
                🎯 Personalized for You
              </h4>
              <div className="bg-gradient-to-r from-cultural/5 to-spiritual/5 p-4 rounded-lg">
                <p className="text-sm mb-3">
                  Today is Amavasya. Traditionally, your caste performs Pitru rituals today in Varanasi.
                  Would you like to book a Pandit for the ceremony?
                </p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="bg-[#468b78] hover:bg-[#468b78]/90 text-accent-foreground"
                    onClick={() => onBookRitual('ritual', undefined)}
                  >
                    Book Pitru Tarpan
                  </Button>
                  <Button size="sm" variant="outline">
                    Learn More
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Pilgrimage Specials Widget */}
        <div>
          <Card className="relative widget-gradient-border">
            <CardContent className="p-6">
              <h4 className="font-semibold mb-4 flex items-center gap-2">
                🛕 Pilgrimage Specials
              </h4>
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-spiritual/5 to-cultural/5 p-4 rounded-lg border border-spiritual/20">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h5 className="font-medium text-foreground">Gaya Pitru Paksha Special</h5>
                      <p className="text-sm text-muted-foreground">2-day package with accommodation</p>
                    </div>
                    <Badge className="bg-spiritual/10 text-spiritual border-spiritual/30">
                      580km
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground mb-3">
                    📍 Vishnupad Temple, Gaya • 🕉️ Pinda Daan Ritual
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-spiritual">₹3,500</span>
                    <Button
                      size="sm"
                      className="bg-[#468b78] hover:bg-[#468b78]/90 text-accent-foreground"
                      onClick={() => onBookRitual('pilgrimage', 'pkg_001')}
                    >
                      Book Package
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
