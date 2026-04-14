import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useToast } from "@/hooks/use-toast";
import { Node } from 'reactflow';
import { AppNodeData } from '../components/familytree/treeStruture/types';

interface SearchContextType {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  searchResults: string[];
  currentIndex: number;
  highlightedNodeId: string | null;
  setHighlightedNodeId: (id: string | null) => void;
  nodes: Node<AppNodeData>[];
  setNodes: (nodes: Node<AppNodeData>[]) => void;
  handleSearch: () => void;
  goToNext: () => void;
  goToPrevious: () => void;
  resetSearch: () => void;
  resetTrigger: number;
  generationCount: number;
  setGenerationCount: (count: number) => void;
  totalMembers: number;
  setTotalMembers: (count: number) => void;
  lineagePath: Node<AppNodeData>[];
  setLineagePath: (path: Node<AppNodeData>[]) => void;
  edges: any[];
  setEdges: (edges: any[]) => void;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

export const SearchProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [highlightedNodeId, setHighlightedNodeId] = useState<string | null>(null);
  const [nodes, setNodes] = useState<Node<AppNodeData>[]>([]);
  const [edges, setEdges] = useState<any[]>([]);
  const [generationCount, setGenerationCount] = useState(0);
  const [totalMembers, setTotalMembers] = useState(0);
  const [lineagePath, setLineagePath] = useState<Node<AppNodeData>[]>([]);
  const { toast } = useToast();

  const [resetTrigger, setResetTrigger] = useState(0);

  const handleSearch = () => {
    if (!searchTerm.trim()) {
      resetSearch();
      return;
    }

    const matches = nodes
      .filter((node: Node<any>) =>
        node.data?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .map(node => node.id);

    if (matches.length > 0) {
      setSearchResults(matches);
      setCurrentIndex(0);
      setHighlightedNodeId(matches[0]);
    } else {
      setCurrentIndex(-1);
      setHighlightedNodeId(null);
      toast({
        title: "No results",
        description: `No family member found matching "${searchTerm}"`,
        variant: "destructive"
      });
    }
  };

  const goToNext = () => {
    if (searchResults.length === 0) return;
    const nextIndex = (currentIndex + 1) % searchResults.length;
    setCurrentIndex(nextIndex);
    setHighlightedNodeId(searchResults[nextIndex]);
  };

  const goToPrevious = () => {
    if (searchResults.length === 0) return;
    const prevIndex = (currentIndex - 1 + searchResults.length) % searchResults.length;
    setCurrentIndex(prevIndex);
    setHighlightedNodeId(searchResults[prevIndex]);
  };

  const resetSearch = () => {
    setSearchTerm('');
    setSearchResults([]);
    setCurrentIndex(-1);
    setHighlightedNodeId(null);
    setResetTrigger(prev => prev + 1);
  };

  return (
    <SearchContext.Provider
      value={{
        searchTerm,
        setSearchTerm,
        searchResults,
        currentIndex,
        highlightedNodeId,
        setHighlightedNodeId,
        nodes,
        setNodes,
        handleSearch,
        goToNext,
        goToPrevious,
        resetSearch,
        resetTrigger,
        generationCount,
        setGenerationCount,
        totalMembers,
        setTotalMembers,
        lineagePath,
        setLineagePath,
        edges,
        setEdges,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = () => {
  const context = useContext(SearchContext);
  if (context === undefined) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
};
