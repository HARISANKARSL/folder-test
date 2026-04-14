import React, { useEffect, useRef, useState } from 'react';
import { Button } from './ui/button';
import { ExternalLink, MapPin, Clock, Phone } from 'lucide-react';

interface Temple {
  id: number;
  name: string;
  city: string;
  state: string;
  deity: string;
  category: string;
  bestTime: string;
  rituals: string[];
  distance: string;
  coordinates: [number, number];
  icon: string;
  timings: string;
  contact: string;
  description: string;
}

interface GoogleMapComponentProps {
  temples: Temple[];
  userLocation: { lat: number; lng: number } | null;
  onTempleClick: (temple: Temple) => void;
}

// Extend the window interface to include google
declare global {
  interface Window {
    google: any;
    templeDetailsHandler?: (templeId: number) => void;
  }
}

const GoogleMapComponent: React.FC<GoogleMapComponentProps> = ({
  temples,
  userLocation,
  onTempleClick
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadGoogleMaps = () => {
      if (window.google && window.google.maps) {
        setIsLoaded(true);
        return;
      }

      // Add Google Maps script if not already loaded
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=YOUR_GOOGLE_MAPS_API_KEY&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = () => setIsLoaded(true);
      document.head.appendChild(script);
    };

    loadGoogleMaps();
  }, []);

  useEffect(() => {
    if (isLoaded && mapRef.current && userLocation) {
      // Initialize the map
      const googleMap = new window.google.maps.Map(mapRef.current, {
        center: { lat: userLocation.lat, lng: userLocation.lng },
        zoom: 8,
        styles: [
          // Retro/Silver theme for spiritual aesthetics
          {
            "elementType": "geometry",
            "stylers": [
              {
                "color": "#f5f5f5"
              }
            ]
          },
          {
            "elementType": "labels.icon",
            "stylers": [
              {
                "visibility": "off"
              }
            ]
          },
          {
            "elementType": "labels.text.fill",
            "stylers": [
              {
                "color": "#616161"
              }
            ]
          },
          {
            "elementType": "labels.text.stroke",
            "stylers": [
              {
                "color": "#f5f5f5"
              }
            ]
          },
          {
            "featureType": "administrative.land_parcel",
            "elementType": "labels.text.fill",
            "stylers": [
              {
                "color": "#bdbdbd"
              }
            ]
          },
          {
            "featureType": "poi",
            "elementType": "geometry",
            "stylers": [
              {
                "color": "#eeeeee"
              }
            ]
          },
          {
            "featureType": "poi",
            "elementType": "labels.text.fill",
            "stylers": [
              {
                "color": "#757575"
              }
            ]
          },
          {
            "featureType": "poi.park",
            "elementType": "geometry",
            "stylers": [
              {
                "color": "#e5e5e5"
              }
            ]
          },
          {
            "featureType": "road",
            "elementType": "geometry",
            "stylers": [
              {
                "color": "#ffffff"
              }
            ]
          },
          {
            "featureType": "water",
            "elementType": "geometry",
            "stylers": [
              {
                "color": "#c9c9c9"
              }
            ]
          }
        ]
      });

      setMap(googleMap);

      // Add user location marker
      if (userLocation) {
        new window.google.maps.Marker({
          position: { lat: userLocation.lat, lng: userLocation.lng },
          map: googleMap,
          title: "You are here",
          icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="8" fill="#3B82F6" stroke="#FFFFFF" stroke-width="2"/>
                <circle cx="12" cy="12" r="3" fill="#FFFFFF"/>
              </svg>
            `),
            scaledSize: new window.google.maps.Size(24, 24)
          }
        });
      }

      // Add temple markers
      temples.forEach((temple) => {
        const marker = new window.google.maps.Marker({
          position: { lat: temple.coordinates[0], lng: temple.coordinates[1] },
          map: googleMap,
          title: temple.name,
          icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="16" cy="16" r="14" fill="#F97316" stroke="#FFFFFF" stroke-width="2"/>
                <text x="16" y="22" text-anchor="middle" font-size="16" fill="white">${temple.icon}</text>
              </svg>
            `),
            scaledSize: new window.google.maps.Size(32, 32)
          }
        });

        // Create info window
        const infoWindow = new window.google.maps.InfoWindow({
          content: `
            <div style="padding: 8px; min-width: 200px; font-family: system-ui;">
              <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: 600; color: #1f2937;">
                ${temple.icon} ${temple.name}
              </h3>
              <div style="margin-bottom: 8px;">
                <p style="margin: 2px 0; font-size: 13px; color: #6b7280;">
                  <span style="font-weight: 500;">Best time:</span> ${temple.bestTime}
                </p>
                <p style="margin: 2px 0; font-size: 13px; color: #6b7280;">
                  <span style="font-weight: 500;">Distance:</span> ${temple.distance}
                </p>
                <p style="margin: 2px 0; font-size: 13px; color: #6b7280;">
                  <span style="font-weight: 500;">Rituals:</span> ${temple.rituals.slice(0, 2).join(", ")}
                </p>
              </div>
              <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                <button 
                  onclick="window.open('https://maps.google.com/dir/?api=1&destination=${temple.coordinates[0]},${temple.coordinates[1]}', '_blank')"
                  style="background: #3b82f6; color: white; border: none; padding: 6px 12px; border-radius: 6px; font-size: 12px; cursor: pointer;"
                >
                  Get Directions
                </button>
                <button 
                  onclick="window.templeDetailsHandler && window.templeDetailsHandler(${temple.id})"
                  style="background: #f97316; color: white; border: none; padding: 6px 12px; border-radius: 6px; font-size: 12px; cursor: pointer;"
                >
                  View Details
                </button>
              </div>
            </div>
          `
        });

        marker.addListener('click', () => {
          infoWindow.open(googleMap, marker);
        });

        // Global handler for temple details
        (window as any).templeDetailsHandler = (templeId: number) => {
          const temple = temples.find(t => t.id === templeId);
          if (temple) {
            onTempleClick(temple);
          }
        };
      });
    }
  }, [isLoaded, userLocation, temples]);

  if (!isLoaded) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-spiritual/10 to-cultural/10 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-spiritual border-t-transparent mx-auto mb-4"></div>
          <p className="text-lg font-medium mb-2">Loading Sacred Map...</p>
          <p className="text-sm text-muted-foreground">
            Connecting to Google Maps services
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative">
      <div ref={mapRef} className="w-full h-full rounded-b-lg" />
      
      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 bg-background/95 backdrop-blur rounded-lg p-3 shadow-lg">
        <h4 className="text-sm font-semibold mb-2">Map Legend</h4>
        <div className="space-y-1 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span>Your Location</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
            <span>Temples & Sacred Sites</span>
          </div>
        </div>
      </div>
      
      {/* Disclaimer */}
      <div className="absolute bottom-4 right-4 bg-background/95 backdrop-blur rounded-lg p-2 text-xs text-muted-foreground max-w-48">
        Note: Add your Google Maps API key to enable full functionality
      </div>
    </div>
  );
};

export default GoogleMapComponent;