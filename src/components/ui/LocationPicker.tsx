import React, { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { MapPin, Search, Loader2, AlertCircle, Navigation, Map } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface LocationData {
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  latitude: number;
  longitude: number;
}

interface LocationPickerProps {
  onLocationSelect: (location: LocationData) => void;
  initialLocation?: Partial<LocationData>;
  isLargeText?: boolean;
  error?: string;
}

declare global {
  interface Window {
    L: any;
  }
}

const LocationPicker: React.FC<LocationPickerProps> = ({
  onLocationSelect,
  initialLocation,
  isLargeText = false,
  error
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState(initialLocation?.address || '');
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(
    initialLocation ? initialLocation as LocationData : null
  );
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);

  // Map refs
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const markerInstance = useRef<any>(null);

  // Manual address input fields
  const [manualAddress, setManualAddress] = useState({
    address: initialLocation?.address || '',
    city: initialLocation?.city || '',
    state: initialLocation?.state || '',
    country: initialLocation?.country || 'India',
    pincode: initialLocation?.pincode || ''
  });

  // Load Leaflet map library
  useEffect(() => {
    if (window.L) {
      setIsMapLoaded(true);
      initializeMap();
      return;
    }

    // Load Leaflet CSS
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);

    // Load Leaflet JS
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => {
      setIsMapLoaded(true);
      initializeMap();
    };
    script.onerror = () => {
      setLocationError('Failed to load map. Please check your internet connection.');
    };
    document.head.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
      if (link.parentNode) {
        link.parentNode.removeChild(link);
      }
    };
  }, []);

  // Initialize map
  const initializeMap = () => {
    if (!mapRef.current || !window.L || mapInstance.current) return;

    // Default to India center
    const defaultLat = initialLocation?.latitude || 20.5937;
    const defaultLng = initialLocation?.longitude || 78.9629;
    const defaultZoom = initialLocation?.latitude ? 15 : 5;

    mapInstance.current = window.L.map(mapRef.current).setView([defaultLat, defaultLng], defaultZoom);

    // Add OpenStreetMap tile layer
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(mapInstance.current);

    // Add click listener
    mapInstance.current.on('click', (e: any) => {
      const { lat, lng } = e.latlng;
      updateMapLocation(lat, lng);
      reverseGeocode(lat, lng);
    });

    // Add initial marker if location exists
    if (initialLocation?.latitude && initialLocation?.longitude) {
      updateMapLocation(initialLocation.latitude, initialLocation.longitude);
    }
  };

  // Update map location and marker
  const updateMapLocation = (lat: number, lng: number) => {
    if (!mapInstance.current || !window.L) return;

    // Remove existing marker
    if (markerInstance.current) {
      mapInstance.current.removeLayer(markerInstance.current);
    }

    // Add new marker
    markerInstance.current = window.L.marker([lat, lng], {
      draggable: true
    }).addTo(mapInstance.current);

    // Add drag listener
    markerInstance.current.on('dragend', (e: any) => {
      const { lat, lng } = e.target.getLatLng();
      reverseGeocode(lat, lng);
    });

    // Center map on location
    mapInstance.current.setView([lat, lng], 15);
  };

  // Free geocoding using OpenStreetMap Nominatim API
  const searchLocation = async (query: string) => {
    if (query.length < 3) return;

    setIsLoading(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(query + ', India')}`
      );
      const data = await response.json();

      const formattedSuggestions = data.map((item: any) => ({
        place_id: item.place_id,
        display_name: item.display_name,
        lat: parseFloat(item.lat),
        lon: parseFloat(item.lon),
        address: item.address || {}
      }));

      setSuggestions(formattedSuggestions);
      setShowSuggestions(formattedSuggestions.length > 0);
    } catch (error) {
      console.error('Error searching location:', error);
      setLocationError('Failed to search locations. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Reverse geocoding using OpenStreetMap Nominatim API
  const reverseGeocode = async (lat: number, lng: number) => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`
      );
      const data = await response.json();

      if (data && data.address) {
        const address = data.address;
        const locationData: LocationData = {
          address: data.display_name || '',
          city: address.city || address.town || address.village || address.suburb || '',
          state: address.state || '',
          country: address.country || 'India',
          pincode: address.postcode || '',
          latitude: lat,
          longitude: lng
        };

        setSelectedLocation(locationData);
        setSearchQuery(locationData.address);
        setManualAddress({
          address: locationData.address,
          city: locationData.city,
          state: locationData.state,
          country: locationData.country,
          pincode: locationData.pincode
        });
        onLocationSelect(locationData);
      }
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      setLocationError('Failed to get address for this location.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    setLocationError(null);

    if (query.length > 2) {
      // Debounce search
      const timeoutId = setTimeout(() => {
        searchLocation(query);
      }, 500);

      return () => clearTimeout(timeoutId);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion: any) => {
    const locationData: LocationData = {
      address: suggestion.display_name,
      city: suggestion.address.city || suggestion.address.town || suggestion.address.village || '',
      state: suggestion.address.state || '',
      country: suggestion.address.country || 'India',
      pincode: suggestion.address.postcode || '',
      latitude: suggestion.lat,
      longitude: suggestion.lon
    };

    setSelectedLocation(locationData);
    setSearchQuery(locationData.address);
    setManualAddress({
      address: locationData.address,
      city: locationData.city,
      state: locationData.state,
      country: locationData.country,
      pincode: locationData.pincode
    });
    setShowSuggestions(false);
    onLocationSelect(locationData);

    // Update map
    updateMapLocation(suggestion.lat, suggestion.lon);
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by this browser.');
      return;
    }

    setIsLoading(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        updateMapLocation(lat, lng);
        reverseGeocode(lat, lng);
      },
      (error) => {
        setIsLoading(false);
        let errorMessage = 'Unable to get your current location.';

        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied. Please enable location services.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out.';
            break;
        }

        setLocationError(errorMessage);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
      }
    );
  };

  const handleManualAddressChange = (field: keyof typeof manualAddress, value: string) => {
    const updatedAddress = { ...manualAddress, [field]: value };
    setManualAddress(updatedAddress);

    // If we have coordinates from selected location, use them; otherwise use default
    const locationData: LocationData = {
      address: updatedAddress.address,
      city: updatedAddress.city,
      state: updatedAddress.state,
      country: updatedAddress.country,
      pincode: updatedAddress.pincode,
      latitude: selectedLocation?.latitude || 0,
      longitude: selectedLocation?.longitude || 0
    };

    setSelectedLocation(locationData);
    onLocationSelect(locationData);
  };

  return (
    <div className="space-y-6">
      {/* Search Input */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Label htmlFor="location-search" className={`font-medium ${isLargeText ? 'text-base' : 'text-sm'}`}>
            Search Location
          </Label>
          <MapPin className="w-4 h-4 text-muted-foreground" />
        </div>

        <div className="relative">
          <div className="relative">
            <Input
              id="location-search"
              type="text"
              placeholder="Search for city, state, or address..."
              value={searchQuery}
              onChange={handleSearchChange}
              className={`rounded-xl border-2 transition-colors pr-10 ${
                isLargeText ? 'h-12 text-base' : 'h-11'
              } ${error ? 'border-destructive focus:border-destructive' : 'focus:border-primary'}`}
            />
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          </div>

          {/* Search Suggestions */}
          {showSuggestions && suggestions.length > 0 && (
            <Card className="absolute top-full left-0 right-0 z-50 mt-1">
              <CardContent className="p-0">
                {suggestions.map((suggestion, index) => (
                  <div
                    key={suggestion.place_id}
                    className="p-3 hover:bg-muted cursor-pointer border-b last:border-b-0"
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium">{suggestion.display_name.split(',')[0]}</p>
                        <p className="text-xs text-muted-foreground">{suggestion.display_name}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {(error || locationError) && (
          <p className="text-xs text-destructive flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            {error || locationError}
          </p>
        )}
      </div>

      {/* Current Location Button */}
      <Button
        type="button"
        variant="outline"
        onClick={getCurrentLocation}
        disabled={isLoading}
        className="w-full"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Getting Location...
          </>
        ) : (
          <>
            <Navigation className="w-4 h-4 mr-2" />
            Use Current Location
          </>
        )}
      </Button>

      {/* Interactive Map */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Label className={`font-medium ${isLargeText ? 'text-base' : 'text-sm'}`}>
            Select on Map
          </Label>
          <Map className="w-4 h-4 text-muted-foreground" />
        </div>

        <div className="relative">
          <div
            ref={mapRef}
            className="w-full h-64 rounded-xl border-2 border-border bg-muted"
            style={{ minHeight: '256px' }}
          >
            {!isMapLoaded && (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Loading map...</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Click on the map to select a location or drag the marker to adjust.
        </p>
      </div>

      {/* Manual Address Input */}
      {/* <div className="space-y-4">
        <Label className={`font-medium ${isLargeText ? 'text-base' : 'text-sm'}`}>
          Or Enter Address Manually
        </Label>

        <div className="grid gap-4">
          <div>
            <Label htmlFor="manual-address" className="text-sm">Address</Label>
            <Input
              id="manual-address"
              type="text"
              placeholder="House/Building, Street"
              value={manualAddress.address}
              onChange={(e) => handleManualAddressChange('address', e.target.value)}
              className="mt-1"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="manual-city" className="text-sm">City</Label>
              <Input
                id="manual-city"
                type="text"
                placeholder="City"
                value={manualAddress.city}
                onChange={(e) => handleManualAddressChange('city', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="manual-state" className="text-sm">State</Label>
              <Input
                id="manual-state"
                type="text"
                placeholder="State"
                value={manualAddress.state}
                onChange={(e) => handleManualAddressChange('state', e.target.value)}
                className="mt-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="manual-country" className="text-sm">Country</Label>
              <Input
                id="manual-country"
                type="text"
                placeholder="Country"
                value={manualAddress.country}
                onChange={(e) => handleManualAddressChange('country', e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="manual-pincode" className="text-sm">Pincode</Label>
              <Input
                id="manual-pincode"
                type="text"
                placeholder="Pincode"
                value={manualAddress.pincode}
                onChange={(e) => handleManualAddressChange('pincode', e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
        </div>
      </div> */}

      {/* Selected Location Display */}
      {/* {selectedLocation && (selectedLocation.city || selectedLocation.address) && (
        <Card>
          <CardContent className="p-4">
            <h4 className={`font-medium mb-2 ${isLargeText ? 'text-base' : 'text-sm'}`}>
              Selected Location
            </h4>
            <div className="space-y-1 text-sm text-muted-foreground">
              {selectedLocation.address && <p><strong>Address:</strong> {selectedLocation.address}</p>}
              {selectedLocation.city && <p><strong>City:</strong> {selectedLocation.city}</p>}
              {selectedLocation.state && <p><strong>State:</strong> {selectedLocation.state}</p>}
              {selectedLocation.country && <p><strong>Country:</strong> {selectedLocation.country}</p>}
              {selectedLocation.pincode && <p><strong>Pincode:</strong> {selectedLocation.pincode}</p>}
              {selectedLocation.latitude !== 0 && selectedLocation.longitude !== 0 && (
                <p className="text-xs">
                  <strong>Coordinates:</strong> {selectedLocation.latitude.toFixed(6)}, {selectedLocation.longitude.toFixed(6)}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )} */}
    </div>
  );
};

export default LocationPicker;