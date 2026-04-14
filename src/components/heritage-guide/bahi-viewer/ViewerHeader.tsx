import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, ChevronRight, X } from "lucide-react";
import type { BahiBook } from "./BahiViewerLayout";
import { IoSearch } from "react-icons/io5";

interface ViewerHeaderProps {
  bahi: BahiBook;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onBackToBooks?: () => void;
  onBackToThumbnails?: () => void;
  currentPage?: number;
  isThumbView?: boolean;
  onSearch?: () => void;
}

export const ViewerHeader: React.FC<ViewerHeaderProps> = ({
  bahi,
  searchQuery,
  onSearchChange,
  onBackToBooks,
  onBackToThumbnails,
  currentPage,
  isThumbView = true,
  onSearch,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && onSearch) {
      onSearch();
    }
  };

  // Clear search function
  const handleClearSearch = () => {
    onSearchChange(""); // Clear the search query - this will trigger handleSearchQueryChange in parent
  };

  return (
    <header className="h-28  flex items-center px-6 gap-4">
      {/* Back Button */}
      <Button
        variant="ghost"
        size="sm"
        className="flex items-center gap-2"
        onClick={onBackToBooks}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Books
      </Button>

      {/* Breadcrumb - Single unified breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <span className="text-foreground font-semibold">{bahi.title}</span>
        {bahi.totalPages > 0 && (
          <>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
            <button
              onClick={onBackToThumbnails}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              {bahi.totalPages} pages
            </button>
          </>
        )}
        {!isThumbView && currentPage && (
          <>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
            <span className="text-primary font-medium">Page {currentPage}</span>
          </>
        )}
      </div>

      {/* Search Bar - Centered */}
     
    </header>
  );
};