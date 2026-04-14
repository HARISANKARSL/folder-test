
import React, { useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Table as TableIcon, Eye, ArrowLeft, Filter, Loader2, Grid, ChevronDown, X } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
} from "@/components/ui/pagination";

import TreeStruture from "./treeStruture/TreeStruture";
import { apiGet } from "@/api/commonApi";
import { FAMILY_TREE_ENDPOINT } from "@/api/endpoint";

const FamilyTree = () => {
  const [viewMode, setViewMode] = useState("table");
  const [searchTerm, setSearchTerm] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    location: "",
    sonName: "",
    grandFatherName: "",
    fatherName: "",
  });
  const [tableData, setTableData] = useState({ families: [], pagination: {} });
  const [families, setFamilies] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const scrollRef = useRef(null);

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  const getFamilyData = async (page = 1, name = "") => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (name) params.set("name", name);
      if (filters.location) params.set("location", filters.location);
      if (filters.sonName) params.set("sonName", filters.sonName);
      if (filters.grandFatherName) params.set("grandFatherName", filters.grandFatherName);
      if (filters.fatherName) params.set("fatherName", filters.fatherName);
      const endpoint = `${FAMILY_TREE_ENDPOINT.GET_FAMILY_TREE}?${params.toString()}`;

      const response = await apiGet(endpoint);

      setTableData(response.data);
      setFamilies(response.data.families);
      setCurrentPage(response.data.pagination.currentPage);
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      getFamilyData(currentPage, searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [currentPage, searchTerm, filters]);

  // Reset to page 1 when search term or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filters]);

  const updateFilter = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setSearchTerm("");
    setFilters({ location: "", sonName: "", grandFatherName: "", fatherName: "" });
    setIsFilterOpen(false);
  };

  const handleViewRecord = (record) => {
    setSelectedRecord(record);
    setShowDetails(true);
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleBack = () => {
    setSelectedRecord(null);
    setShowDetails(false);
  };

  const { totalPages, totalItems } = tableData.pagination;

  const paginate = (pageNum) => {
    if (pageNum >= 1 && pageNum <= totalPages) {
      setCurrentPage(pageNum);
    }
  };

  return (
    <div className="space-y-6">
      {!showDetails ? (
        <>
          {/* Header + Search Row */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
            {/* Heading */}
            <div>
              <h1 className="text-3xl font-bold text-[#231f20]">
                Family Tree Management
              </h1>
              <p className="text-gray-600 mt-1">
                Manage and view family tree records
              </p>
            </div>

            {/* Search + Filter Controls */}
            <div className="flex items-center gap-3">
              <div className="relative w-80">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-10"
                  placeholder="Search by root name..."
                />
              </div>

              <Button
                variant="outline"
                className={`h-10 px-4 ${isFilterOpen || activeFilterCount > 0
                    ? "border-[#8ea33b] text-[#8ea33b]"
                    : ""
                  }`}
                onClick={() => setIsFilterOpen(!isFilterOpen)}
              >
                <Filter size={16} className="mr-2" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="ml-1.5 inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-[#8ea33b] rounded-full">
                    {activeFilterCount}
                  </span>
                )}
                <ChevronDown
                  size={14}
                  className={`ml-1 transition-transform duration-200 ${isFilterOpen ? "rotate-180" : ""
                    }`}
                />
              </Button>

              {(searchTerm || activeFilterCount > 0) && (
                <Button
                  variant="outline"
                  className="h-10 px-4 text-red-500 border-red-200 hover:bg-red-50"
                  onClick={clearFilters}
                >
                  <X size={16} className="mr-2" />
                  Clear
                </Button>
              )}
            </div>
          </div>

          {/* Advanced Filter Panel */}
          <Collapsible open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <CollapsibleContent className="overflow-hidden data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
              <Card className="mb-4">
                <CardContent className="pt-5 pb-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">
                        Location
                      </label>
                      <Input
                        value={filters.location}
                        onChange={(e) => updateFilter("location", e.target.value)}
                        placeholder="e.g. ताराहट"
                        className="h-9"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">
                        Son Name
                      </label>
                      <Input
                        value={filters.sonName}
                        onChange={(e) => updateFilter("sonName", e.target.value)}
                        placeholder="e.g. रामकुमार"
                        className="h-9"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">
                        Father Name
                      </label>
                      <Input
                        value={filters.fatherName}
                        onChange={(e) => updateFilter("fatherName", e.target.value)}
                        placeholder="e.g. राम"
                        className="h-9"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-gray-700">
                        Grandfather Name
                      </label>
                      <Input
                        value={filters.grandFatherName}
                        onChange={(e) => updateFilter("grandFatherName", e.target.value)}
                        placeholder="e.g. मुन्नालाल"
                        className="h-9"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CollapsibleContent>
          </Collapsible>

          {/* TABLE */}
          <Card>
            <CardContent className="pt-6">
              <div className="text-sm text-gray-600 mb-4">
                Showing {families.length} of {totalItems} results
              </div>

              {/* Loader */}
              {isLoading ? (
                <div className="flex justify-center items-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-[#8ea33b]" />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-sm">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-2 text-left font-medium text-gray-600">
                          Ancestor Name
                        </th>
                        <th className="px-4 py-2 text-left font-medium text-gray-600">
                          Family Key
                        </th>
                        <th className="px-4 py-2 text-left font-medium text-gray-600">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {families.map((record, index) => (
                        <tr key={index} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-2 font-medium">
                            {record.rootName}
                          </td>
                          <td className="px-4 py-2 text-gray-600">
                            {record.familyKey}
                          </td>
                          <td className="px-4 py-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleViewRecord(record)}
                              className="h-8 px-2"
                            >
                              <Eye size={16} />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>

                  </table>
                </div>
              )}

              {/* PAGINATION */}
              <div className="flex justify-center mt-6">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => paginate(currentPage - 1)}
                        className={
                          currentPage === 1
                            ? "pointer-events-none opacity-50"
                            : ""
                        }
                      />
                    </PaginationItem>

                    {[currentPage - 1, currentPage, currentPage + 1]
                      .filter((p) => p >= 1 && p <= (totalPages ?? 1))
                      .map((page) => (
                        <PaginationItem key={page}>
                          <PaginationLink
                            onClick={() => paginate(page)}
                            isActive={currentPage === page}
                          >
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      ))}

                    <PaginationItem>
                      <PaginationNext
                        onClick={() => paginate(currentPage + 1)}
                        className={
                          currentPage === totalPages
                            ? "pointer-events-none opacity-50"
                            : ""
                        }
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            </CardContent>
          </Card>
        </>

      ) : (
        // DETAILS PAGE
        <div className="space-y-6" ref={scrollRef}>
          {/* Header */}
          <div className="bg-white rounded-sm shadow-sm px-6 py-4 flex items-center gap-6">
            <Button
              variant="outline"
              onClick={handleBack}
              className="flex items-center gap-2 shrink-0"
            >
              <ArrowLeft size={16} />
              Back to List
            </Button>

            <div className="h-8 w-px bg-gray-200" />

            {selectedRecord && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {selectedRecord.rootName}
                </h2>
                <p className="text-sm text-gray-600">
                  Key: <span className="font-medium">{selectedRecord.familyKey}</span>
                </p>
              </div>
            )}
          </div>

          {/* Tree */}
          <div className="bg-white w-full h-[calc(100vh-9rem)] rounded-sm overflow-hidden">
            {/* <div className="bg-white w-full h-100vh rounded-sm overflow-hidden"> */}
            <TreeStruture selectedRecord={selectedRecord} />
          </div>
        </div>

      )}
    </div>
  );
};

export default FamilyTree;
