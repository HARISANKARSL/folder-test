import React, { useState, useRef, useEffect } from 'react';
import { UserPlus, Heart, Baby, Trash2, Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface NodeMenuProps {
  children: React.ReactNode;
  nodeData?: any;
  onAddParent: (node: any) => void;
  onAddSpouse: (node: any) => void;
  onAddChild: (node: any) => void;
  onDelete: (node: any) => void;
}

const NodeMenu: React.FC<NodeMenuProps> = ({
  children,
  nodeData,
  onAddParent,
  onAddSpouse,
  onAddChild,
  onDelete
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    if (!isPinned && !isDropdownOpen) {
      timeoutRef.current = setTimeout(() => {
        setIsOpen(false);
      }, 300); // 300ms delay to allow moving mouse to buttons
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    const newPinnedState = !isPinned;
    setIsPinned(newPinnedState);
    if (newPinnedState) {
      setIsOpen(true);
    } else if (!isDropdownOpen) {
      setIsOpen(isOpen);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        if (!isDropdownOpen) {
          setIsOpen(false);
          setIsPinned(false);
        }
      }
    };

    if (isOpen || isPinned) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [isOpen, isPinned, isDropdownOpen]);

  const actionBtnS = "flex items-center justify-center rounded-full shadow-lg transition-all duration-200 hover:scale-110 active:scale-95 z-[101]";

  return (
    <div
      className="relative"
      ref={menuRef}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
      {isOpen && (
        <>
          {/* Top: Add Dropdown Menu */}
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 z-[101]">
            <DropdownMenu
              open={isDropdownOpen}
              onOpenChange={(open) => {
                setIsDropdownOpen(open);
                if (!open && !isPinned) setIsOpen(false);
              }}
            >
              <DropdownMenuTrigger asChild>
                <button
                  className={`${actionBtnS} bg-blue-600 px-4 py-1.5 text-white gap-1.5 rounded-full whitespace-nowrap`}
                  title="Add Relative"
                  onClick={(e) => { e.stopPropagation(); }}
                >
                  <Plus size={16} />
                  <span className="text-xs font-bold">Add</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent onClick={(e) => e.stopPropagation()}>
                {(!nodeData?.permissions || nodeData.permissions.canAddParents) && (
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onAddParent(nodeData); setIsDropdownOpen(false); setIsOpen(false); setIsPinned(false); }} className="cursor-pointer">
                    <UserPlus className="mr-2 h-4 w-4" />
                    <span>Parent</span>
                  </DropdownMenuItem>
                )}
                {(!nodeData?.permissions || nodeData.permissions.canAddChild) && (
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onAddChild(nodeData); setIsDropdownOpen(false); setIsOpen(false); setIsPinned(false); }} className="cursor-pointer">
                    <Baby className="mr-2 h-4 w-4" />
                    <span>Child</span>
                  </DropdownMenuItem>
                )}
                {(!nodeData?.permissions || nodeData.permissions.canAddSpouse) && (
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onAddSpouse(nodeData); setIsDropdownOpen(false); setIsOpen(false); setIsPinned(false); }} className="cursor-pointer">
                    <Heart className="mr-2 h-4 w-4" />
                    <span>Spouse</span>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Bottom: Delete */}
          <button
            className={`${actionBtnS} absolute top-full left-1/2 -translate-x-1/2 mt-3 bg-red-500 p-2.5 text-white rounded-full`}
            onClick={(e) => { e.stopPropagation(); onDelete(nodeData); setIsOpen(false); setIsPinned(false); }}
            title="Delete Member"
          >
            <Trash2 size={20} />
          </button>
        </>
      )}
    </div>
  );
};

export default NodeMenu;
