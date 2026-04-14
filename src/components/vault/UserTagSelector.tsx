import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { X, Search, Users, Check, Loader2 } from 'lucide-react';
import { TaggedUser } from '@/api/vaultService';
import vaultService from '@/api/vaultService';

interface UserTagSelectorProps {
  selectedUsers: TaggedUser[];
  onUsersChange: (users: TaggedUser[]) => void;
  placeholder?: string;
  disabled?: boolean;
  excludeUserId?: string; // Exclude the current user (owner) from the list
  excludeUserIds?: string[]; // Exclude multiple users (e.g., already shared with)
}

const PAGE_SIZE = 20;

export const UserTagSelector: React.FC<UserTagSelectorProps> = ({
  selectedUsers,
  onUsersChange,
  placeholder = 'Search FamilyaConnect users...',
  disabled = false,
  excludeUserId,
  excludeUserIds = [],
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [users, setUsers] = useState<TaggedUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const filterUsers = useCallback((mapped: TaggedUser[]) => {
    let filtered = mapped;
    // Filter out the current user (owner) if excludeUserId is provided
    if (excludeUserId) {
      filtered = filtered.filter(u => u.userId !== excludeUserId);
    }
    // Filter out users who already have access
    if (excludeUserIds.length > 0) {
      filtered = filtered.filter(u => !excludeUserIds.includes(u.userId));
    }
    return filtered;
  }, [excludeUserId, excludeUserIds]);

  const fetchUsers = async (search: string, page: number = 0, append: boolean = false) => {
    if (page === 0) {
      setIsLoading(true);
    } else {
      setIsLoadingMore(true);
    }

    try {
      const response = await vaultService.lookupHeritageUsers(search || undefined, page, PAGE_SIZE);
      if (response.success && Array.isArray(response.data)) {
        const mapped: TaggedUser[] = response.data.map((u) => ({
          userId: u.id,
          userName: u.name,
          userEmail: u.email,
        }));

        const filtered = filterUsers(mapped);

        if (append) {
          setUsers(prev => {
            // Avoid duplicates when appending
            const existingIds = new Set(prev.map(u => u.userId));
            const newUsers = filtered.filter(u => !existingIds.has(u.userId));
            return [...prev, ...newUsers];
          });
        } else {
          setUsers(filtered);
        }

        // Check if there are more pages
        setHasMore(response.data.length === PAGE_SIZE);
        setTotalCount(prev => append ? prev : filtered.length);
      } else {
        if (!append) {
          setUsers([]);
          setTotalCount(0);
        }
        setHasMore(false);
      }
    } catch (error) {
      console.error('[UserTagSelector] Error fetching users:', error);
      if (!append) {
        setUsers([]);
        setTotalCount(0);
      }
      setHasMore(false);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  const loadMore = useCallback(() => {
    if (!isLoadingMore && hasMore) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      fetchUsers(searchTerm, nextPage, true);
    }
  }, [isLoadingMore, hasMore, currentPage, searchTerm]);

  // Handle scroll for infinite loading
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    const { scrollTop, scrollHeight, clientHeight } = target;

    // Load more when scrolled to bottom (with 50px threshold)
    if (scrollHeight - scrollTop - clientHeight < 50 && !isLoadingMore && hasMore) {
      loadMore();
    }
  }, [loadMore, isLoadingMore, hasMore]);

  // Fetch users on dropdown open
  useEffect(() => {
    if (isOpen) {
      setCurrentPage(0);
      setHasMore(true);
      fetchUsers(searchTerm, 0, false);
    }
  }, [isOpen, excludeUserId, excludeUserIds.length]);

  // Debounced search
  useEffect(() => {
    if (!isOpen) return;

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      setCurrentPage(0);
      setHasMore(true);
      fetchUsers(searchTerm, 0, false);
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [searchTerm]);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const isUserSelected = (userId: string) => {
    return selectedUsers.some((u) => u.userId === userId);
  };

  const toggleUserSelection = (user: TaggedUser) => {
    if (isUserSelected(user.userId)) {
      onUsersChange(selectedUsers.filter((u) => u.userId !== user.userId));
    } else {
      onUsersChange([...selectedUsers, user]);
    }
  };

  const removeUser = (userId: string) => {
    onUsersChange(selectedUsers.filter((u) => u.userId !== userId));
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Search Input */}
      <div className="relative cursor-pointer">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onClick={() => setIsOpen(true)}
          placeholder={placeholder}
          disabled={disabled}
          className="pl-9 pr-14 bg-[#F5F0EB] rounded-lg h-10 text-sm"
        />
        {selectedUsers.length > 0 && (
          <div className="absolute right-1.5 top-1/2 transform -translate-y-1/2 flex items-center gap-0.5">
            <Badge variant="secondary" className="bg-primary text-white text-[10px] px-1.5 py-0 h-5 min-w-[20px] justify-center">
              {selectedUsers.length}
            </Badge>
            {!disabled && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUsersChange([]);
                }}
                className="p-0.5 hover:bg-gray-200 rounded-full transition-colors"
                title="Clear all"
              >
                <X className="h-2.5 w-2.5 text-gray-400" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Dropdown List - positioned above the input */}
      {isOpen && (
        <Card className="absolute z-50 w-full bottom-full mb-1 p-0 shadow-lg border overflow-hidden">
          {/* Scrollable list */}
          <div
            ref={listRef}
            className="max-h-[200px] overflow-y-auto overflow-x-hidden"
            onScroll={handleScroll}
          >
            {isLoading ? (
              <div className="py-6 flex flex-col items-center justify-center gap-1.5">
                <Loader2 className="h-4 w-4 animate-spin text-primary/50" />
                <p className="text-[11px] text-muted-foreground">Loading users...</p>
              </div>
            ) : users.length === 0 ? (
              <div className="py-6 flex flex-col items-center justify-center gap-1">
                <Users className="h-4 w-4 text-muted-foreground/40" />
                <p className="text-[11px] text-muted-foreground">
                  {searchTerm ? 'No results found' : 'No users found'}
                </p>
              </div>
            ) : (
              <>
                {users.map((user) => {
                  const isSelected = isUserSelected(user.userId);
                  return (
                    <div
                      key={user.userId}
                      onClick={() => toggleUserSelection(user)}
                      className={`flex items-center gap-2 px-2.5 py-1.5 cursor-pointer transition-colors border-b last:border-b-0 overflow-hidden ${
                        isSelected
                          ? 'bg-primary/5 hover:bg-primary/10'
                          : 'hover:bg-muted/50'
                      }`}
                    >
                      {/* Avatar */}
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold flex-shrink-0 ${
                        isSelected
                          ? 'bg-primary text-white'
                          : 'bg-gradient-to-br from-gray-100 to-gray-200 text-gray-600'
                      }`}>
                        {isSelected ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          getInitials(user.userName)
                        )}
                      </div>

                      {/* User info — single line: name + email */}
                      <div className="flex-1 min-w-0 flex items-center gap-1.5 overflow-hidden">
                        <span className="text-xs font-medium text-gray-900 truncate max-w-[120px]">
                          {user.userName}
                        </span>
                        {user.userEmail && (
                          <span className="text-[10px] text-muted-foreground truncate max-w-[100px] hidden sm:inline">
                            {user.userEmail}
                          </span>
                        )}
                      </div>

                      {/* Selection indicator */}
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                      )}
                    </div>
                  );
                })}
                {/* Loading more indicator */}
                {isLoadingMore && (
                  <div className="py-2 flex items-center justify-center gap-1.5 border-t">
                    <Loader2 className="h-3 w-3 animate-spin text-primary/50" />
                    <p className="text-[10px] text-muted-foreground">Loading more...</p>
                  </div>
                )}
                {/* Scroll for more hint */}
                {!isLoadingMore && hasMore && users.length >= PAGE_SIZE && (
                  <div className="py-1.5 text-center border-t">
                    <p className="text-[10px] text-muted-foreground">Scroll for more users</p>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer with count */}
          <div className="px-2.5 py-1 bg-muted/50 border-t flex items-center justify-between overflow-hidden">
            <span className="text-[10px] text-muted-foreground flex items-center gap-1 min-w-0 flex-1 truncate">
              <Users className="h-2.5 w-2.5 flex-shrink-0" />
              {isLoading
                ? 'Searching...'
                : searchTerm
                  ? `"${searchTerm.length > 20 ? searchTerm.slice(0, 20) + '...' : searchTerm}"`
                  : 'All Users'
              }
            </span>
            {!isLoading && users.length > 0 && (
              <span className="text-[10px] text-muted-foreground">
                {users.length}{hasMore ? '+' : ''} found
              </span>
            )}
          </div>
        </Card>
      )}

      {/* Selected Users - Inline chips */}
      {selectedUsers.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1.5 overflow-hidden">
          {selectedUsers.map((user) => (
            <Badge
              key={user.userId}
              variant="secondary"
              className="flex items-center gap-1 py-0.5 px-2 bg-primary/5 border border-primary/20 text-primary text-[11px] h-6 max-w-full"
            >
              <span className="w-4 h-4 rounded-full bg-primary/15 flex items-center justify-center text-[9px] font-bold flex-shrink-0">
                {getInitials(user.userName)[0]}
              </span>
              <span className="max-w-[80px] truncate">{user.userName.split(' ')[0]}</span>
              {!disabled && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeUser(user.userId);
                  }}
                  className="ml-0.5 hover:text-destructive transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserTagSelector;
