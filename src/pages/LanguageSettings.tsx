import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Globe, Check, Languages, ChevronRight } from "lucide-react";
import { toast } from "sonner";

interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  isPopular: boolean;
  isRegional: boolean;
  speakers?: string;
}

const LanguageSettings = () => {
  const languages: Language[] = [
    { code: "en", name: "English", nativeName: "English", flag: "🇬🇧", isPopular: true, isRegional: false, speakers: "1.5B+ speakers" },
    { code: "hi", name: "Hindi", nativeName: "हिंदी", flag: "🇮🇳", isPopular: true, isRegional: false, speakers: "600M+ speakers" },
    { code: "bn", name: "Bengali", nativeName: "বাংলা", flag: "🇧🇩", isPopular: true, isRegional: true, speakers: "265M+ speakers" },
    { code: "te", name: "Telugu", nativeName: "తెలుగు", flag: "🇮🇳", isPopular: true, isRegional: true, speakers: "95M+ speakers" },
    { code: "mr", name: "Marathi", nativeName: "मराठी", flag: "🇮🇳", isPopular: true, isRegional: true, speakers: "83M+ speakers" },
    { code: "ta", name: "Tamil", nativeName: "தமிழ்", flag: "🇮🇳", isPopular: true, isRegional: true, speakers: "80M+ speakers" },
    { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી", flag: "🇮🇳", isPopular: false, isRegional: true, speakers: "56M+ speakers" },
    { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", flag: "🇮🇳", isPopular: false, isRegional: true, speakers: "44M+ speakers" },
    { code: "ml", name: "Malayalam", nativeName: "മലയാളം", flag: "🇮🇳", isPopular: false, isRegional: true, speakers: "38M+ speakers" },
    { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", flag: "🇮🇳", isPopular: false, isRegional: true, speakers: "125M+ speakers" },
    { code: "or", name: "Odia", nativeName: "ଓଡ଼ିଆ", flag: "🇮🇳", isPopular: false, isRegional: true, speakers: "38M+ speakers" },
    { code: "as", name: "Assamese", nativeName: "অসমীয়া", flag: "🇮🇳", isPopular: false, isRegional: true, speakers: "15M+ speakers" },
    { code: "ur", name: "Urdu", nativeName: "اردو", flag: "🇵🇰", isPopular: false, isRegional: true, speakers: "230M+ speakers" },
    { code: "sa", name: "Sanskrit", nativeName: "संस्कृत", flag: "🇮🇳", isPopular: false, isRegional: false, speakers: "Classical" }
  ];

  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [selectedSecondaryLanguage, setSelectedSecondaryLanguage] = useState<string | null>(null);

  const handleLanguageChange = (code: string) => {
    setSelectedLanguage(code);
    localStorage.setItem("familya_language", code);
    toast.success("Language updated successfully");
  };

  const handleSecondaryLanguageChange = (code: string | null) => {
    setSelectedSecondaryLanguage(code);
    if (code) {
      localStorage.setItem("familya_secondary_language", code);
    } else {
      localStorage.removeItem("familya_secondary_language");
    }
    toast.success("Secondary language updated");
  };

  const popularLanguages = languages.filter(lang => lang.isPopular);
  const regionalLanguages = languages.filter(lang => lang.isRegional && !lang.isPopular);
  const otherLanguages = languages.filter(lang => !lang.isPopular && !lang.isRegional);

  const selectedLangDetails = languages.find(lang => lang.code === selectedLanguage);
  const secondaryLangDetails = languages.find(lang => lang.code === selectedSecondaryLanguage);

  const LanguageCard = ({ language, isSelected, onClick }: { language: Language; isSelected: boolean; onClick: () => void }) => (
    <div
      className={`relative p-4 rounded-lg border transition-all cursor-pointer hover:shadow-md ${
        isSelected
          ? "border-primary bg-primary/5"
          : "border-border hover:border-primary/50"
      }`}
      onClick={onClick}
    >
      {isSelected && (
        <div className="absolute top-2 right-2">
          <Check className="h-4 w-4 text-primary" />
        </div>
      )}
      <div className="flex items-center gap-3">
        <div className="text-3xl">{language.flag}</div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-base truncate">{language.name}</h4>
          <p className="text-sm text-muted-foreground truncate">{language.nativeName}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Language Settings</h1>
          <p className="text-muted-foreground">
            Choose your preferred language to personalize your experience
          </p>
        </div>

        {/* Current Selection Display */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              <div className="flex items-center gap-4 flex-1">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Globe className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground mb-1">Primary Language</p>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{selectedLangDetails?.flag}</span>
                    <div>
                      <h3 className="font-semibold">{selectedLangDetails?.name}</h3>
                      <p className="text-sm text-muted-foreground">{selectedLangDetails?.nativeName}</p>
                    </div>
                  </div>
                </div>
              </div>

              {secondaryLangDetails && (
                <>
                  <Separator orientation="vertical" className="hidden md:block h-16" />
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Languages className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground mb-1">Secondary Language</p>
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{secondaryLangDetails?.flag}</span>
                        <div>
                          <h3 className="font-semibold">{secondaryLangDetails?.name}</h3>
                          <p className="text-sm text-muted-foreground">{secondaryLangDetails?.nativeName}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Language Selection Tabs */}
        <Tabs defaultValue="primary" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="primary">
              <Globe className="h-4 w-4 mr-2" />
              Primary Language
            </TabsTrigger>
            <TabsTrigger value="secondary">
              <Languages className="h-4 w-4 mr-2" />
              Secondary Language
            </TabsTrigger>
          </TabsList>

          {/* Primary Language Tab */}
          <TabsContent value="primary" className="space-y-6">
            {/* Popular Languages */}
            <Card>
              <CardHeader>
                <CardTitle>Popular Languages</CardTitle>
                <CardDescription>Most commonly used languages</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {popularLanguages.map((language) => (
                    <LanguageCard
                      key={language.code}
                      language={language}
                      isSelected={selectedLanguage === language.code}
                      onClick={() => handleLanguageChange(language.code)}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Regional Languages */}
            <Card>
              <CardHeader>
                <CardTitle>Regional Languages</CardTitle>
                <CardDescription>Languages from different regions of India</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {regionalLanguages.map((language) => (
                    <LanguageCard
                      key={language.code}
                      language={language}
                      isSelected={selectedLanguage === language.code}
                      onClick={() => handleLanguageChange(language.code)}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Other Languages */}
            {otherLanguages.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Other Languages</CardTitle>
                  <CardDescription>Additional language options</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {otherLanguages.map((language) => (
                      <LanguageCard
                        key={language.code}
                        language={language}
                        isSelected={selectedLanguage === language.code}
                        onClick={() => handleLanguageChange(language.code)}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Secondary Language Tab */}
          <TabsContent value="secondary" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Choose Secondary Language</CardTitle>
                <CardDescription>
                  Select a backup language for untranslated content (optional)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div
                  className={`p-4 rounded-lg border transition-all cursor-pointer ${
                    !selectedSecondaryLanguage
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                  onClick={() => handleSecondaryLanguageChange(null)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-semibold">None</p>
                        <p className="text-sm text-muted-foreground">Use only primary language</p>
                      </div>
                    </div>
                    {!selectedSecondaryLanguage && (
                      <Check className="h-4 w-4 text-primary" />
                    )}
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {languages
                    .filter(lang => lang.code !== selectedLanguage)
                    .map((language) => (
                      <LanguageCard
                        key={`secondary-${language.code}`}
                        language={language}
                        isSelected={selectedSecondaryLanguage === language.code}
                        onClick={() => handleSecondaryLanguageChange(language.code)}
                      />
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

      </div>
    </div>
  );
};

export default LanguageSettings;
