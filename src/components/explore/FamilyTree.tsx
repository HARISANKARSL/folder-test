import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PlusIcon } from "lucide-react";
import TreeStruture from "../familytree/treeStruture/TreeStruture";
import { AddFamilyMemberDialog } from "./AddFamilyMemberDialog";
import { apiPost } from "@/api/commonApi";
import { FAMILY_TREE_ENDPOINT } from "@/api/endpoint";
import { useToggle } from "@/contexts/ToggleContext";

export interface FamilyMember {
  id: string;
  name: string;
  birth?: string;
  death?: string;
  spouse?: string;
  occupation?: string;
  location?: string;
  generation: number;
  gender: 'male' | 'female';
  alive: boolean;
  hasRituals: boolean;
  hasStories: boolean;
  hasPhotos: boolean;
  photoCount?: number;
  ritualsCount?: number;
  relation: string;
  nodePosition: { x: number; y: number };
}

interface FamilyTreeProps {
  onAddMember: (context: { type: 'parent' | 'spouse' | 'child'; selectedMember?: FamilyMember }) => void;
  onMemberClick: (member: FamilyMember) => void;
  onGenerateStoryVideo: () => void;
}

const relationshipLabels = {
  // Parent to child relationships
  'gg1-g1': 'son',
  'gg2-g1': 'son',
  'g1-p1': 'son',
  'g2-p1': 'son',
  'p1-c1': 'son',
  'p1-c2': 'son',
  // Spouse relationships
  'gg1-gg2': 'spouse',
  'g1-g2': 'spouse',
  'p1-p2': 'spouse'
};

const FamilyTree = ({ onAddMember, onMemberClick, onGenerateStoryVideo }: FamilyTreeProps) => {

  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isMemberExist, setIsMemberExist] = useState(false);
  const [formData, setFormData] = useState<any>({});

  const { toggle } = useToggle();
  const handleAddMemberClick = () => {
    setIsDialogOpen(true);
  };

  const handleDialogSubmit = async (data: any) => {
    // setIsLoading(true);
    try {
      const response = await apiPost(
        FAMILY_TREE_ENDPOINT.FAMILY_CREATE, data
      );
      toggle();
    } catch (error) {
      console.error("Failed to fetch family data:", error);
    } finally {
      // setIsLoading(false);
    }
  };

  // const handleDialogSubmit = (data: any) => {
  //   // Dummy API call
  //   console.log("API Call:", data);
  //   // You can add your actual API call here
  // };

  const addUndoAction = (action: string) => {
    setUndoActions(prev => [...prev, action]);
  };


  return (
    <Card className="p-0 bg-gray-50 relative overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        {/* <div>
          <h3 className="text-lg font-semibold">Your Family Tree</h3>
        </div> */}
        {/* <div className="flex items-center space-x-2">
          {isMemberExist === false && (
             <Button 
            variant="default" 
            size="sm" 
              onClick={handleAddMemberClick}
            className="bg-gradient-to-r from-primary to-accent hover:opacity-90"
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            Add First Family Memeber
          </Button>
          )}
         
         
        </div> */}
      </div>

      {/* Tree Canvas with Cultural Background */}
      <div className="flex h-full">
        <div className="bg-white w-full h-[calc(100vh-9rem)] rounded-sm overflow-hidden">

          <TreeStruture selectedRecord={null} setIsMemberExist={setIsMemberExist} />
        </div>

      </div>
      <AddFamilyMemberDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSubmit={handleDialogSubmit}
        setFormData={setFormData}
        formData={formData}
      />
    </Card>
  );
};

export default FamilyTree;