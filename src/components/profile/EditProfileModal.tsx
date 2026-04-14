import React from "react";
import { UserRoundPen } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import EditProfileForm from "./EditProfileForm";

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const EditProfileModal = ({ isOpen, onClose }: EditProfileModalProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        variant="glass"
        className="max-w-4xl max-h-[90vh] overflow-y-auto border-white/20 shadow-2xl rounded-2xl"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-gradient-to-br from-orange-400/20 to-amber-400/20 backdrop-blur-sm border border-orange-200/50">
              <UserRoundPen className="h-5 w-5 text-orange-600" />
            </div>
            <span className="font-semibold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              Edit Profile
            </span>
          </DialogTitle>
        </DialogHeader>
        <EditProfileForm onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
};

export default EditProfileModal;
