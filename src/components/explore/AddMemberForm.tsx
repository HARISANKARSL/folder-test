import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, Users, Crown, Heart, MapPin, Calendar, Phone, Mail, FileText, Info, Globe, Camera, Link, User } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { FamilyMember } from "./FamilyTree";
import { useAddMemberForm } from "./hooks/useAddMemberForm";

interface AddMemberFormProps {
  context: {
    type: 'parent' | 'spouse' | 'child';
    selectedMember?: FamilyMember;
  } | null;
  onClose: () => void;
}

const AddMemberForm: React.FC<AddMemberFormProps> = ({ context, onClose }) => {
  const {
    formData,
    setFormData,
    getContextualTitle,
    getDashboardContextualMessage,
    getRelationOptions,
    getGotraSuggestions,
    getCasteSuggestions,
    getVillageSuggestions,
    getOccupationSuggestions,
    getMaritalStatusOptions,
    getCommonRituals,
    getCommonDeities,
    handleSave,
    handleAutoSuggest,
  } = useAddMemberForm({ context, onClose });

  const [activeTab, setActiveTab] = useState("basic");
  const [language, setLanguage] = useState("english");

  // Helper function to update nested state
  const updateCurrentLocation = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      currentLocation: { ...prev.currentLocation, [field]: value },
      ...(prev.isSameLocation && {
        ancestralLocation: { ...prev.ancestralLocation, [field]: value }
      })
    }));
  };

  const updateAncestralLocation = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      ancestralLocation: { ...prev.ancestralLocation, [field]: value }
    }));
  };

  const updateContactInfo = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      contactInfo: { ...prev.contactInfo, [field]: value }
    }));
  };

  const updateRitualPreferences = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      ritualPreferences: { ...prev.ritualPreferences, [field]: value }
    }));
  };

  const addRitual = (ritual: string) => {
    if (!formData.ritualPreferences.specificRituals.includes(ritual)) {
      updateRitualPreferences('specificRituals', [...formData.ritualPreferences.specificRituals, ritual]);
    }
  };

  const removeRitual = (ritual: string) => {
    updateRitualPreferences('specificRituals', formData.ritualPreferences.specificRituals.filter(r => r !== ritual));
  };

  const addDeity = (deity: string) => {
    if (!formData.ritualPreferences.personalDeities.includes(deity)) {
      updateRitualPreferences('personalDeities', [...formData.ritualPreferences.personalDeities, deity]);
    }
  };

  const removeDeity = (deity: string) => {
    updateRitualPreferences('personalDeities', formData.ritualPreferences.personalDeities.filter(d => d !== deity));
  };

  return (
    <TooltipProvider>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            {getContextualTitle()}
          </h2>
          {getDashboardContextualMessage() && (
            <div className="text-sm text-muted-foreground mt-2 p-3 bg-primary/5 rounded-lg border border-primary/10">
              {getDashboardContextualMessage()}
            </div>
          )}
          {context?.selectedMember && (
            <div className="text-sm text-muted-foreground mt-2">
              Adding to: <Badge variant="outline">{context.selectedMember.name}</Badge>
            </div>
          )}
        </div>

        {/* Language Selector */}
        <div className="flex justify-end">
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="english">🇬🇧 English</SelectItem>
              <SelectItem value="hindi">🇮🇳 हिंदी</SelectItem>
              <SelectItem value="bengali">🇧🇩 বাংলা</SelectItem>
              <SelectItem value="gujarati">🇮🇳 ગુજરાતી</SelectItem>
              <SelectItem value="marathi">🇮🇳 मराठी</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="basic">Basic Info</TabsTrigger>
            <TabsTrigger value="location">Location</TabsTrigger>
            <TabsTrigger value="dates">Dates & Status</TabsTrigger>
            <TabsTrigger value="culture">Culture & Rituals</TabsTrigger>
            <TabsTrigger value="additional">Additional Info</TabsTrigger>
          </TabsList>

          {/* Basic Information Tab */}
          <TabsContent value="basic" className="space-y-4">
            <Card className="p-4">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <Crown className="w-4 h-4 text-primary" />
                Basic Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="w-3 h-3 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Enter the complete name as it appears in official documents</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="Enter full name"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="relation">Relation</Label>
                  <Select 
                    value={formData.relation} 
                    onValueChange={(value) => setFormData({ ...formData, relation: value })}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select relation" />
                    </SelectTrigger>
                    <SelectContent>
                      {getRelationOptions().map((relation) => (
                        <SelectItem key={relation} value={relation.toLowerCase()}>
                          {relation}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="gender">Gender</Label>
                  <Select 
                    value={formData.gender} 
                    onValueChange={(value) => setFormData({ ...formData, gender: value })}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">
                        <div className="flex items-center gap-2">
                          <Heart className="w-3 h-3 text-pink-500" />
                          Female
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Marital Status */}
                <div>
                  <Label htmlFor="maritalStatus">Marital Status</Label>
                  <Select 
                    value={formData.maritalStatus} 
                    onValueChange={(value) => setFormData({ ...formData, maritalStatus: value })}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {getMaritalStatusOptions().map((status) => (
                        <SelectItem key={status} value={status.toLowerCase()}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Occupation with AI suggestions */}
                <div>
                  <Label htmlFor="occupation">Occupation</Label>
                  <Select 
                    value={formData.occupation} 
                    onValueChange={(value) => setFormData({ ...formData, occupation: value })}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select or type occupation" />
                    </SelectTrigger>
                    <SelectContent>
                      {getOccupationSuggestions().map((occupation) => (
                        <SelectItem key={occupation} value={occupation.toLowerCase()}>
                          {occupation}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Contact Information */}
                <div>
                  <div className="flex items-center gap-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Phone className="w-3 h-3 text-muted-foreground" />
                  </div>
                  <Input
                    id="phone"
                    value={formData.contactInfo.phone}
                    onChange={(e) => updateContactInfo('phone', e.target.value)}
                    placeholder="Optional - for modern tracing"
                    className="mt-1"
                  />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Mail className="w-3 h-3 text-muted-foreground" />
                  </div>
                  <Input
                    id="email"
                    type="email"
                    value={formData.contactInfo.email}
                    onChange={(e) => updateContactInfo('email', e.target.value)}
                    placeholder="Optional - for communication"
                    className="mt-1"
                  />
                </div>

                {/* Unique Identifier */}
                <div className="md:col-span-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="uniqueIdentifier">Unique Identifier</Label>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="w-3 h-3 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Personal reference like Aadhaar, family code, or custom tag for record-keeping</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Input
                    id="uniqueIdentifier"
                    value={formData.uniqueIdentifier}
                    onChange={(e) => setFormData({ ...formData, uniqueIdentifier: e.target.value })}
                    placeholder="e.g., Aadhaar, family tag, or personal reference"
                    className="mt-1"
                  />
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Location Tab */}
          <TabsContent value="location" className="space-y-4">
            <Card className="p-4">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                Location Information
              </h3>

              {/* Same Location Checkbox */}
              <div className="flex items-center space-x-2 mb-4 p-3 bg-secondary/20 rounded-lg">
                <Checkbox 
                  id="isSameLocation"
                  checked={formData.isSameLocation}
                  onCheckedChange={(checked) => {
                    setFormData(prev => ({
                      ...prev,
                      isSameLocation: checked as boolean,
                      ...(checked && {
                        ancestralLocation: { ...prev.currentLocation }
                      })
                    }));
                  }}
                />
                <Label htmlFor="isSameLocation" className="font-medium">
                  Current location is same as ancestral location
                </Label>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Current Location */}
                <div className="space-y-4">
                  <h4 className="font-medium text-primary">Current Location</h4>
                  
                  <div>
                    <Label htmlFor="currentVillage">Village/City</Label>
                    <Select 
                      value={formData.currentLocation.village} 
                      onValueChange={(value) => updateCurrentLocation('village', value)}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select or type village" />
                      </SelectTrigger>
                      <SelectContent>
                        {getVillageSuggestions().map((village) => (
                          <SelectItem key={village} value={village}>
                            {village}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="currentDistrict">District</Label>
                    <Input
                      id="currentDistrict"
                      value={formData.currentLocation.district}
                      onChange={(e) => updateCurrentLocation('district', e.target.value)}
                      placeholder="Enter district"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="currentState">State/Region</Label>
                    <Input
                      id="currentState"
                      value={formData.currentLocation.state}
                      onChange={(e) => updateCurrentLocation('state', e.target.value)}
                      placeholder="Enter state"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="currentPinCode">Pin Code</Label>
                    <Input
                      id="currentPinCode"
                      value={formData.currentLocation.pinCode}
                      onChange={(e) => updateCurrentLocation('pinCode', e.target.value)}
                      placeholder="Enter pin code"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <Label htmlFor="currentCountry">Country</Label>
                      <Globe className="w-3 h-3 text-muted-foreground" />
                    </div>
                    <Select 
                      value={formData.currentLocation.country} 
                      onValueChange={(value) => updateCurrentLocation('country', value)}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="India">🇮🇳 India</SelectItem>
                        <SelectItem value="USA">🇺🇸 United States</SelectItem>
                        <SelectItem value="Canada">🇨🇦 Canada</SelectItem>
                        <SelectItem value="UK">🇬🇧 United Kingdom</SelectItem>
                        <SelectItem value="Australia">🇦🇺 Australia</SelectItem>
                        <SelectItem value="UAE">🇦🇪 UAE</SelectItem>
                        <SelectItem value="Singapore">🇸🇬 Singapore</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Ancestral Location */}
                {!formData.isSameLocation && (
                  <div className="space-y-4">
                    <h4 className="font-medium text-primary">Ancestral Location</h4>
                    
                    <div>
                      <Label htmlFor="ancestralVillage">Ancestral Village</Label>
                      <Select 
                        value={formData.ancestralLocation.village} 
                        onValueChange={(value) => updateAncestralLocation('village', value)}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select ancestral village" />
                        </SelectTrigger>
                        <SelectContent>
                          {getVillageSuggestions().map((village) => (
                            <SelectItem key={village} value={village}>
                              {village}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="ancestralDistrict">Ancestral District</Label>
                      <Input
                        id="ancestralDistrict"
                        value={formData.ancestralLocation.district}
                        onChange={(e) => updateAncestralLocation('district', e.target.value)}
                        placeholder="Enter ancestral district"
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="ancestralState">Ancestral State</Label>
                      <Input
                        id="ancestralState"
                        value={formData.ancestralLocation.state}
                        onChange={(e) => updateAncestralLocation('state', e.target.value)}
                        placeholder="Enter ancestral state"
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="ancestralPinCode">Ancestral Pin Code</Label>
                      <Input
                        id="ancestralPinCode"
                        value={formData.ancestralLocation.pinCode}
                        onChange={(e) => updateAncestralLocation('pinCode', e.target.value)}
                        placeholder="Enter ancestral pin code"
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="ancestralCountry">Country of Origin</Label>
                      <Select 
                        value={formData.ancestralLocation.country} 
                        onValueChange={(value) => updateAncestralLocation('country', value)}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="India">🇮🇳 India</SelectItem>
                          <SelectItem value="Pakistan">🇵🇰 Pakistan</SelectItem>
                          <SelectItem value="Bangladesh">🇧🇩 Bangladesh</SelectItem>
                          <SelectItem value="Nepal">🇳🇵 Nepal</SelectItem>
                          <SelectItem value="Sri Lanka">🇱🇰 Sri Lanka</SelectItem>
                          <SelectItem value="Myanmar">🇲🇲 Myanmar</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </TabsContent>

          {/* Dates & Status Tab */}
          <TabsContent value="dates" className="space-y-4">
            <Card className="p-4">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                Dates & Life Status
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Birth Information */}
                <div className="space-y-4">
                  <h4 className="font-medium text-primary">Birth Information</h4>
                  
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <Label htmlFor="birthYear">Year</Label>
                      <Input
                        id="birthYear"
                        type="number"
                        value={formData.birthYear}
                        onChange={(e) => setFormData({ ...formData, birthYear: e.target.value })}
                        placeholder="e.g., 1950"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="birthMonth">Month (Optional)</Label>
                      <Select 
                        value={formData.birthMonth} 
                        onValueChange={(value) => setFormData({ ...formData, birthMonth: value })}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Month" />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({length: 12}, (_, i) => (
                            <SelectItem key={i+1} value={(i+1).toString()}>
                              {new Date(2000, i).toLocaleString('en', {month: 'long'})}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="birthDay">Day (Optional)</Label>
                      <Input
                        id="birthDay"
                        type="number"
                        min="1"
                        max="31"
                        value={formData.birthDay}
                        onChange={(e) => setFormData({ ...formData, birthDay: e.target.value })}
                        placeholder="Day"
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="isEstimatedBirth"
                      checked={formData.isEstimatedBirth}
                      onCheckedChange={(checked) => setFormData({ ...formData, isEstimatedBirth: checked as boolean })}
                    />
                    <Label htmlFor="isEstimatedBirth">Estimated/Approximate birth date</Label>
                  </div>
                </div>

                {/* Death Information */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-primary">Life Status</h4>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="isAlive"
                        checked={formData.isAlive}
                        onCheckedChange={(checked) => setFormData({ 
                          ...formData, 
                          isAlive: checked as boolean,
                          deathYear: checked ? '' : formData.deathYear,
                          deathMonth: checked ? '' : formData.deathMonth,
                          deathDay: checked ? '' : formData.deathDay
                        })}
                      />
                      <Label htmlFor="isAlive">Currently alive</Label>
                    </div>
                  </div>

                  {!formData.isAlive && (
                    <>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <Label htmlFor="deathYear">Death Year</Label>
                          <Input
                            id="deathYear"
                            type="number"
                            value={formData.deathYear}
                            onChange={(e) => setFormData({ ...formData, deathYear: e.target.value })}
                            placeholder="e.g., 2020"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="deathMonth">Month</Label>
                          <Select 
                            value={formData.deathMonth} 
                            onValueChange={(value) => setFormData({ ...formData, deathMonth: value })}
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue placeholder="Month" />
                            </SelectTrigger>
                            <SelectContent>
                              {Array.from({length: 12}, (_, i) => (
                                <SelectItem key={i+1} value={(i+1).toString()}>
                                  {new Date(2000, i).toLocaleString('en', {month: 'long'})}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="deathDay">Day</Label>
                          <Input
                            id="deathDay"
                            type="number"
                            min="1"
                            max="31"
                            value={formData.deathDay}
                            onChange={(e) => setFormData({ ...formData, deathDay: e.target.value })}
                            placeholder="Day"
                            className="mt-1"
                          />
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="isEstimatedDeath"
                          checked={formData.isEstimatedDeath}
                          onCheckedChange={(checked) => setFormData({ ...formData, isEstimatedDeath: checked as boolean })}
                        />
                        <Label htmlFor="isEstimatedDeath">Estimated/Approximate death date</Label>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Culture & Rituals Tab */}
          <TabsContent value="culture" className="space-y-4">
            <Card className="p-4">
              <h3 className="font-semibold text-lg mb-3">Cultural & Spiritual Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Traditional Details */}
                <div className="space-y-4">
                  <h4 className="font-medium text-primary">Traditional Details</h4>
                  
                  <div>
                    <div className="flex items-center gap-2">
                      <Label htmlFor="gotra">Gotra</Label>
                      <Tooltip>
                        <TooltipTrigger>
                          <Info className="w-3 h-3 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Patrilineal clan lineage in Hindu tradition</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <Select 
                      value={formData.gotra} 
                      onValueChange={(value) => setFormData({ ...formData, gotra: value })}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select gotra" />
                      </SelectTrigger>
                      <SelectContent>
                        {getGotraSuggestions().map((gotra) => (
                          <SelectItem key={gotra} value={gotra}>
                            {gotra}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="caste">Caste/Community</Label>
                    <Select 
                      value={formData.caste} 
                      onValueChange={(value) => setFormData({ ...formData, caste: value })}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select caste" />
                      </SelectTrigger>
                      <SelectContent>
                        {getCasteSuggestions().map((caste) => (
                          <SelectItem key={caste} value={caste}>
                            {caste}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Ritual Preferences */}
                <div className="space-y-4">
                  <h4 className="font-medium text-primary">Ritual & Spiritual Preferences</h4>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="hasRituals"
                      checked={formData.ritualPreferences.hasRituals}
                      onCheckedChange={(checked) => updateRitualPreferences('hasRituals', checked)}
                    />
                    <Label htmlFor="hasRituals">Connected to family rituals</Label>
                  </div>

                  {formData.ritualPreferences.hasRituals && (
                    <>
                      <div>
                        <Label>Specific Rituals</Label>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {getCommonRituals().map((ritual) => (
                            <Button
                              key={ritual}
                              variant={formData.ritualPreferences.specificRituals.includes(ritual) ? "default" : "outline"}
                              size="sm"
                              onClick={() => 
                                formData.ritualPreferences.specificRituals.includes(ritual) 
                                  ? removeRitual(ritual) 
                                  : addRitual(ritual)
                              }
                            >
                              {ritual}
                            </Button>
                          ))}
                        </div>
                        {formData.ritualPreferences.specificRituals.length > 0 && (
                          <div className="mt-2">
                            <p className="text-sm text-muted-foreground">Selected rituals:</p>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {formData.ritualPreferences.specificRituals.map((ritual) => (
                                <Badge key={ritual} variant="secondary" className="text-xs">
                                  {ritual}
                                  <button
                                    onClick={() => removeRitual(ritual)}
                                    className="ml-1 text-red-500"
                                  >
                                    ×
                                  </button>
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div>
                        <Label htmlFor="templeMemberships">Temple Memberships</Label>
                        <Input
                          id="templeMemberships"
                          value={formData.ritualPreferences.templeMemberships.join(', ')}
                          onChange={(e) => updateRitualPreferences('templeMemberships', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                          placeholder="e.g., Kashi Vishwanath, Local Hanuman Temple"
                          className="mt-1"
                        />
                      </div>

                      <div>
                        <Label>Personal Deities</Label>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {getCommonDeities().map((deity) => (
                            <Button
                              key={deity}
                              variant={formData.ritualPreferences.personalDeities.includes(deity) ? "default" : "outline"}
                              size="sm"
                              onClick={() => 
                                formData.ritualPreferences.personalDeities.includes(deity) 
                                  ? removeDeity(deity) 
                                  : addDeity(deity)
                              }
                            >
                              {deity}
                            </Button>
                          ))}
                        </div>
                        {formData.ritualPreferences.personalDeities.length > 0 && (
                          <div className="mt-2">
                            <p className="text-sm text-muted-foreground">Selected deities:</p>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {formData.ritualPreferences.personalDeities.map((deity) => (
                                <Badge key={deity} variant="secondary" className="text-xs">
                                  {deity}
                                  <button
                                    onClick={() => removeDeity(deity)}
                                    className="ml-1 text-red-500"
                                  >
                                    ×
                                  </button>
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Additional Information Tab */}
          <TabsContent value="additional" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Bio & Stories */}
              <Card className="p-4">
                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  Biography & Stories
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="bioSummary">Bio Summary</Label>
                    <Textarea
                      id="bioSummary"
                      value={formData.bioSummary}
                      onChange={(e) => setFormData({ ...formData, bioSummary: e.target.value })}
                      placeholder="Brief biography, important milestones, notable contributions..."
                      className="mt-1"
                      rows={4}
                    />
                  </div>

                  <div>
                    <Label htmlFor="notes">Additional Notes</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Any additional information, stories, or family anecdotes..."
                      className="mt-1"
                      rows={3}
                    />
                  </div>
                </div>
              </Card>

              {/* Media & Documents */}
              <Card className="p-4">
                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-primary" />
                  Media & Documents
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="photoUrl">Profile Photo</Label>
                    <div className="mt-1 flex gap-2">
                      <Input
                        id="photoUrl"
                        value={formData.photoUrl}
                        onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
                        placeholder="Photo URL or upload"
                      />
                      <Button variant="outline" size="sm">
                        <Upload className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div>
                    <Label>Document Uploads</Label>
                    <div className="mt-2 p-4 border-2 border-dashed border-border rounded-lg text-center">
                      <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground mb-2">
                        Upload birth/death certificates, family documents, or photos
                      </p>
                      <Button variant="outline" size="sm">
                        Choose Files
                      </Button>
                    </div>
                    {formData.documents.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {formData.documents.map((doc, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-white rounded border border-border/20">
                            <span className="text-sm">{doc.name}</span>
                            <Button variant="ghost" size="sm">Remove</Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </div>

            {/* AI Smart Suggestions */}
            <Card className="p-4 bg-white border border-border/20">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <User className="w-4 h-4" />
                AI Smart Suggestions
              </h3>
              <p className="text-sm text-muted-foreground mb-3">
                Let our AI help you find potential matches based on your family's gotra, village, and other details.
              </p>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={handleAutoSuggest}
                >
                  <Users className="w-4 h-4 mr-2" />
                  Find Potential Matches
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => updateRitualPreferences('hasRituals', true)}
                >
                  🪔 Mark as Ritual-linked
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setFormData({ ...formData, isAlive: false })}
                >
                  🕯️ Mark as Deceased
                </Button>
              </div>
            </Card>

            {/* Quick Link Options */}
            <Card className="p-4 bg-gradient-to-r from-primary/10 to-accent/10">
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <Link className="w-4 h-4" />
                Quick Link Family Members
              </h4>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm">
                  + Add Spouse
                </Button>
                <Button variant="outline" size="sm">
                  + Add Child
                </Button>
                <Button variant="outline" size="sm">
                  + Add Parent
                </Button>
                <Button variant="outline" size="sm">
                  + Add Sibling
                </Button>
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Form Actions */}
        <div className="flex justify-between pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleAutoSuggest}>
              Auto-link to Known Family
            </Button>
            <Button onClick={handleSave} className="bg-primary hover:bg-primary/90">
              Save Family Member
            </Button>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default AddMemberForm;