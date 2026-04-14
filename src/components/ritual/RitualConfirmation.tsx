import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Calendar, Clock, MapPin, User, Phone } from 'lucide-react';
import WhatsAppButton from '@/components/user/WhatsAppButton';

const RitualConfirmation = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const bookingDetails = location.state?.bookingDetails || {
    ritualType: "Pitru Paksha",
    panditName: "Pandit Rajendra Sharma",
    date: "26 Sept 2025",
    time: "7:00 AM",
    location: "Dashashwamedh Ghat",
    panditPhone: "9876543210",
    bookingId: "RB2025001",
    totalAmount: 2500
  };

  const generateWhatsAppMessage = () => {
    return `Namaste Panditji,

I have booked a ${bookingDetails.ritualType} ritual with you for ${bookingDetails.date} at ${bookingDetails.time}.

Booking ID: ${bookingDetails.bookingId}
Location: ${bookingDetails.location}

Looking forward to the ritual. Please confirm the details.

Thank you! 🙏`;
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-2">Booking Confirmed!</h1>
        <p className="text-muted-foreground">Your ritual has been successfully booked</p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Ritual Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <User className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">{bookingDetails.panditName}</p>
                <p className="text-sm text-muted-foreground">Pandit</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#468b78]/10 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-[#468b78]" />
              </div>
              <div>
                <p className="font-medium">{bookingDetails.date}</p>
                <p className="text-sm text-muted-foreground">Date</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-secondary" />
              </div>
              <div>
                <p className="font-medium">{bookingDetails.time}</p>
                <p className="text-sm text-muted-foreground">Time</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-cultural/10 rounded-lg flex items-center justify-center">
                <MapPin className="w-5 h-5 text-cultural" />
              </div>
              <div>
                <p className="font-medium">{bookingDetails.location}</p>
                <p className="text-sm text-muted-foreground">Location</p>
              </div>
            </div>
          </div>

          <div className="border-t pt-4 mt-6">
            <h3 className="font-semibold mb-3">Your Ritual with {bookingDetails.panditName} is confirmed for</h3>
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-4 mb-4">
              <p className="text-center">
                📅 <span className="font-semibold">{bookingDetails.date}</span> |
                🕖 <span className="font-semibold">{bookingDetails.time}</span>
              </p>
              <p className="text-center text-sm text-muted-foreground mt-1">
                📍 {bookingDetails.location}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <WhatsAppButton
                phoneNumber={bookingDetails.panditPhone}
                message={generateWhatsAppMessage()}
                type="call"
                className="flex-1 sm:flex-initial"
              >
                <Phone className="w-4 h-4 mr-2" />
                Call on WhatsApp
              </WhatsAppButton>

              <WhatsAppButton
                phoneNumber={bookingDetails.panditPhone}
                message={generateWhatsAppMessage()}
                type="chat"
                className="flex-1 sm:flex-initial"
              >
                💬 Chat on WhatsApp
              </WhatsAppButton>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          variant="outline"
          onClick={() => navigate('/user')}
          className="flex-1"
        >
          Go to Dashboard
        </Button>
        <Button
          onClick={() => navigate('/my-rituals')}
          className="flex-1"
        >
          View My Rituals
        </Button>
      </div>
    </div>
  );
};

export default RitualConfirmation;
