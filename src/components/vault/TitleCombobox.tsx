import React, { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronDown, Search, FolderOpen } from "lucide-react";

interface Collection {
  id: string;
  name: string;
  fileCount?: number;
}

interface TitleComboboxProps {
  value: string;
  collectionId: string | null;
  onChange: (value: string, collectionId: string | null) => void;
  collections: Collection[];
}

export function TitleCombobox({
  value,
  collectionId,
  onChange,
  collections,
}: TitleComboboxProps) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value);
  const [showAllOnOpen, setShowAllOnOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
        setShowAllOnOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (newValue: string) => {
    if (newValue.length > 255) {
      return;
    }
    setInputValue(newValue);
    onChange(newValue, null);
    setShowAllOnOpen(false);
    setOpen(true);
  };

  const handleSelectExisting = (collection: Collection) => {
    setInputValue(collection.name);
    onChange(collection.name, collection.id);
    setOpen(false);
    setShowAllOnOpen(false);
  };

  const handleToggleDropdown = () => {
    if (open) {
      setOpen(false);
      setShowAllOnOpen(false);
    } else {
      setOpen(true);
      setShowAllOnOpen(true);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      setOpen(false);
      setShowAllOnOpen(false);
      inputRef.current?.blur();
    } else if (e.key === 'Escape') {
      setOpen(false);
      setShowAllOnOpen(false);
    }
  };

  const filteredCollections = showAllOnOpen
    ? collections
    : inputValue.trim().length > 0
    ? collections.filter((collection) =>
        collection.name.toLowerCase().includes(inputValue.toLowerCase())
      )
    : [];

  const displayCollections = filteredCollections.slice(0, 10);

  return (
    <div className="relative" ref={wrapperRef}>
      <div className="space-y-1">
        <div className="relative flex items-center">
          <Input
            ref={inputRef}
            value={inputValue}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onClick={() => {
              if (collections.length > 0 && !open) {
                setOpen(true);
                setShowAllOnOpen(true);
              }
            }}
            placeholder="Enter a name or select existing memory..."
            className="pr-10"
            maxLength={255}
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleToggleDropdown}
            className="absolute right-0 h-full px-3 hover:bg-transparent"
          >
            <ChevronDown className={cn(
              "h-4 w-4 transition-transform",
              open && "rotate-180"
            )} />
          </Button>
        </div>
        {inputValue.trim().length > 0 && (
          <p className={cn(
            "text-xs",
            inputValue.length > 240 ? "text-destructive" : "text-muted-foreground"
          )}>
            {inputValue.length}/255 characters
          </p>
        )}
      </div>

      {/* Dropdown list */}
      {open && displayCollections.length > 0 && (
        <Card className="absolute z-50 w-full mt-1 p-0 shadow-lg border-2">
          <div className="max-h-80 overflow-y-auto">
            {/* Header when showing all */}
            {showAllOnOpen && (
              <div className="px-3 py-2 bg-muted/50 border-b sticky top-0">
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <FolderOpen className="h-3.5 w-3.5" />
                  <span>Select from {collections.length} existing memories</span>
                </div>
              </div>
            )}

            {/* Search indicator when filtering */}
            {!showAllOnOpen && inputValue.trim().length > 0 && (
              <div className="px-3 py-2 bg-muted border-b sticky top-0">
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground/1">
                  <Search className="h-3.5 w-3.5" />
                  <span>
                    {displayCollections.length} {displayCollections.length === 1 ? 'match' : 'matches'} found
                  </span>
                </div>
              </div>
            )}

            {/* Collection list */}
            {displayCollections.map((collection) => (
              <div
                key={collection.id}
                onClick={() => handleSelectExisting(collection)}
                className={cn(
                  "px-3 py-2.5 cursor-pointer hover:bg-default transition-colors",
                  "border-b last:border-b-0",
                  collectionId === collection.id && "bg-accent/50"
                )}
              >
                <div className="flex items-start gap-2">
                  <FolderOpen className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{collection.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      Add to this memory • {collection.fileCount || 0} {collection.fileCount === 1 ? 'file' : 'files'}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Show more indicator */}
            {filteredCollections.length > 10 && (
              <div className="px-3 py-2 bg-muted/30 text-xs text-center text-muted-foreground">
                +{filteredCollections.length - 10} more memories. Type to search.
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Empty state when no memories exist at all (dropdown button clicked) */}
      {open && showAllOnOpen && collections.length === 0 && (
        <Card className="absolute z-50 w-full mt-1 p-4 shadow-lg border-2">
          <div className="text-center text-sm text-muted-foreground space-y-2">
            <div className="flex justify-center">
              <FolderOpen className="h-8 w-8 text-muted-foreground/50" />
            </div>
            <p className="font-medium">No memories yet</p>
            <p className="text-xs">Enter a name above to create your first memory</p>
          </div>
        </Card>
      )}

      {/* Empty state when searching but no results */}
      {open && !showAllOnOpen && inputValue.trim().length > 0 && displayCollections.length === 0 && collections.length > 0 && (
        <Card className="absolute z-50 w-full mt-1 p-4 shadow-lg border-2">
          <div className="text-center text-sm text-muted-foreground">
            <p className="font-medium">No existing memories found</p>
            <p className="text-xs mt-1">Press Enter to create a new memory with this name</p>
          </div>
        </Card>
      )}
    </div>
  );
}
