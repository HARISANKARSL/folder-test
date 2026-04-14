import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Users,
  ArrowRight,
  AlertTriangle,
  CheckCircle,
  User,
} from "lucide-react";

interface MergeTreeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const MergeTreeModal = ({ isOpen, onClose }: MergeTreeModalProps) => {
  const [selectedNode1, setSelectedNode1] = useState("");
  const [selectedNode2, setSelectedNode2] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  const familyMembers = [
    { id: "1", name: "Badri Prasad", generation: "Great Grandfather", branch: "Paternal" },
    { id: "2", name: "Har Prasad", generation: "Grandfather", branch: "Paternal" },
    { id: "3", name: "Ramesh Kumar", generation: "Father", branch: "Paternal" },
    { id: "4", name: "Priya Sharma", generation: "Mother", branch: "Maternal" },
    { id: "5", name: "Raj Sharma", generation: "Grandfather", branch: "Maternal" },
  ];

  const validateMerge = () => {
    if (!selectedNode1 || !selectedNode2) return null;
    
    const node1 = familyMembers.find(m => m.id === selectedNode1);
    const node2 = familyMembers.find(m => m.id === selectedNode2);
    
    if (!node1 || !node2) return null;
    
    if (node1.generation === node2.generation && node1.branch !== node2.branch) {
      return { valid: true, message: "Compatible merge - same generation, different branches" };
    }
    
    return { valid: false, message: "Cannot merge - incompatible generations or same branch" };
  };

  const mergeValidation = validateMerge();

  const handlePreview = () => {
    if (mergeValidation?.valid) {
      setShowPreview(true);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Merge Family Trees
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="text-sm text-muted-foreground">
            Select two family members from different branches to merge their lineages.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <label className="text-sm font-medium">First Family Member</label>
              <Select value={selectedNode1} onValueChange={setSelectedNode1}>
                <SelectTrigger>
                  <SelectValue placeholder="Select person..." />
                </SelectTrigger>
                <SelectContent>
                  {familyMembers.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        <div>
                          <div className="font-medium">{member.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {member.generation} - {member.branch}
                          </div>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium">Second Family Member</label>
              <Select value={selectedNode2} onValueChange={setSelectedNode2}>
                <SelectTrigger>
                  <SelectValue placeholder="Select person..." />
                </SelectTrigger>
                <SelectContent>
                  {familyMembers.filter(m => m.id !== selectedNode1).map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        <div>
                          <div className="font-medium">{member.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {member.generation} - {member.branch}
                          </div>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {selectedNode1 && selectedNode2 && (
            <div className="flex items-center justify-center gap-4 p-4 bg-secondary rounded-lg">
              <div className="text-center">
                <div className="font-medium">
                  {familyMembers.find(m => m.id === selectedNode1)?.name}
                </div>
                <Badge variant="outline" className="text-xs mt-1">
                  {familyMembers.find(m => m.id === selectedNode1)?.branch}
                </Badge>
              </div>
              <ArrowRight className="w-5 h-5 text-muted-foreground" />
              <div className="text-center">
                <div className="font-medium">
                  {familyMembers.find(m => m.id === selectedNode2)?.name}
                </div>
                <Badge variant="outline" className="text-xs mt-1">
                  {familyMembers.find(m => m.id === selectedNode2)?.branch}
                </Badge>
              </div>
            </div>
          )}

          {mergeValidation && (
            <Alert className={mergeValidation.valid ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
              <div className="flex items-center gap-2">
                {mergeValidation.valid ? (
                  <CheckCircle className="w-4 h-4 text-green-600" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                )}
                <AlertDescription className={mergeValidation.valid ? "text-green-700" : "text-red-700"}>
                  {mergeValidation.message}
                </AlertDescription>
              </div>
            </Alert>
          )}

          {showPreview && mergeValidation?.valid && (
            <Card className="p-4">
              <h4 className="font-medium mb-3">Merge Preview</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Combined family members:</span>
                  <span className="font-medium">24 → 28</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total generations:</span>
                  <span className="font-medium">5 → 6</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Connected rituals:</span>
                  <span className="font-medium">12 → 18</span>
                </div>
              </div>
            </Card>
          )}

          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            {!showPreview ? (
              <Button 
                onClick={handlePreview} 
                disabled={!mergeValidation?.valid}
                className="flex-1"
              >
                Preview Merge
              </Button>
            ) : (
              <Button onClick={onClose} className="flex-1">
                Confirm Merge
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MergeTreeModal;