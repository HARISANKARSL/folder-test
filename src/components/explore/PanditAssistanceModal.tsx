import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HelpCircle, Phone, MessageCircle, Calendar, Star } from "lucide-react";

interface PanditAssistanceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PanditAssistanceModal = ({ isOpen, onClose }: PanditAssistanceModalProps) => {
  const pandits = [
    {
      id: 1,
      name: "Pandit Rajesh Sharma",
      specialization: "Family Rituals & Genealogy",
      experience: "15+ years",
      rating: 4.8,
      location: "Delhi",
      languages: ["Hindi", "Sanskrit", "English"],
      price: "₹500/consultation",
      image: `${import.meta.env.BASE_URL}pu-uploads/da735c1f-c46b-422b-988a-19ccb2ed7f65.png`
    },
    {
      id: 2,
      name: "Acharya Suresh Joshi",
      specialization: "Gotra Research & Lineage",
      experience: "20+ years",
      rating: 4.9,
      location: "Varanasi",
      languages: ["Hindi", "Sanskrit"],
      price: "₹750/consultation",
      image: `${import.meta.env.BASE_URL}pu-uploads/570875d9-b318-4fe4-a788-c54b72fcf6ba.png`
    }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5" />
            Pandit Assistance for Family Tree Research
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="text-center bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-950 dark:to-amber-950 p-4 rounded-lg">
            <h3 className="font-semibold text-lg mb-2">Get Expert Help with Your Family Research</h3>
            <p className="text-sm text-muted-foreground">
              Connect with experienced pandits who specialize in genealogy research, gotra verification, and family history documentation
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pandits.map((pandit) => (
              <Card key={pandit.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white font-bold">
                      {pandit.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg">{pandit.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{pandit.specialization}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-medium">{pandit.rating}</span>
                        <span className="text-sm text-muted-foreground">({pandit.experience})</span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Location:</span>
                    <Badge variant="outline">{pandit.location}</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Languages:</span>
                    <div className="flex gap-1">
                      {pandit.languages.map((lang) => (
                        <Badge key={lang} variant="secondary" className="text-xs">{lang}</Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Consultation:</span>
                    <span className="font-semibold text-primary">{pandit.price}</span>
                  </div>
                  
                  <div className="flex gap-2 pt-2">
                    <Button size="sm" className="flex-1">
                      <Phone className="w-4 h-4 mr-1" />
                      Call Now
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      <MessageCircle className="w-4 h-4 mr-1" />
                      Chat
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      <Calendar className="w-4 h-4 mr-1" />
                      Book
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="bg-muted/50 p-4 rounded-lg">
            <h4 className="font-semibold mb-2">What Our Pandits Can Help With:</h4>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li>• Gotra verification and lineage research</li>
              <li>• Family tree documentation and validation</li>
              <li>• Missing ancestor information discovery</li>
              <li>• Regional family history research</li>
              <li>• Traditional family records interpretation</li>
              <li>• Ritual planning based on family traditions</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PanditAssistanceModal;