import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FamilyMember } from "./FamilyTree";
import AddMemberForm from "./AddMemberForm";

interface AddMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  context: {
    type: 'parent' | 'spouse' | 'child';
    selectedMember?: FamilyMember;
  } | null;
}

const AddMemberModal = ({ isOpen, onClose, context }: AddMemberModalProps) => {

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <AddMemberForm context={context} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
};

export default AddMemberModal;