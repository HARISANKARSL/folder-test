const fs = require('fs');
const file = 'src/pages/Vault.tsx';
let content = fs.readFileSync(file, 'utf8');

var replaceThis = `<div className="container mx-auto px-4 py-8">
        <div className="mb-8">`;

var withThis = `<div className="container mx-auto px-4 py-4">
        <div className="bg-neutral-50 p-3 lg:p-4 rounded-lg">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:block lg:w-72 flex-shrink-0">
              <VaultSidebar
                onFilesSelected={handleFilesSelected}
                onAddStory={() => setIsStoryModalOpen(true)}
                onUploadPhoto={() => {
                  setActiveTab('photos');
                  setIsStoryModalOpen(true);
                }}
                onUploadVideo={() => {
                  setActiveTab('videos');
                  setIsStoryModalOpen(true);
                }}
                onUploadDocument={() => {
                  setActiveTab('documents');
                  setIsStoryModalOpen(true);
                }}
                onUploadAudio={() => {
                  setActiveTab('audios');
                  setIsStoryModalOpen(true);
                }}
                tagFilter={tagFilter}
                onTagFilterChange={setTagFilter}
                sharedFilter={sharedFilter}
                onSharedFilterChange={setSharedFilter}
                memoriesCount={filteredMemories.length}
              />
            </aside>

            {/* Mobile Sidebar Sheet */}
            <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
              <SheetContent side="left" className="w-80 p-4 overflow-y-auto">
                <VaultSidebar
                  onFilesSelected={(files) => {
                    handleFilesSelected(files);
                    setIsSidebarOpen(false);
                  }}
                  onAddStory={() => {
                    setIsStoryModalOpen(true);
                    setIsSidebarOpen(false);
                  }}
                  onUploadPhoto={() => {
                    setActiveTab('photos');
                    setIsStoryModalOpen(true);
                    setIsSidebarOpen(false);
                  }}
                  onUploadVideo={() => {
                    setActiveTab('videos');
                    setIsStoryModalOpen(true);
                    setIsSidebarOpen(false);
                  }}
                  onUploadDocument={() => {
                    setActiveTab('documents');
                    setIsStoryModalOpen(true);
                    setIsSidebarOpen(false);
                  }}
                  onUploadAudio={() => {
                    setActiveTab('audios');
                    setIsStoryModalOpen(true);
                    setIsSidebarOpen(false);
                  }}
                  tagFilter={tagFilter}
                  onTagFilterChange={(filter) => {
                    setTagFilter(filter);
                    setIsSidebarOpen(false);
                  }}
                  sharedFilter={sharedFilter}
                  onSharedFilterChange={(filter) => {
                    setSharedFilter(filter);
                    setIsSidebarOpen(false);
                  }}
                  memoriesCount={filteredMemories.length}
                />
              </SheetContent>
            </Sheet>

            <div className="flex-1 min-w-0 flex flex-col gap-4">
              <div className="mb-4">`;

content = content.replace(replaceThis, withThis);

var endReplace = `          </div>
        </div>
      </div>

      <StoryEditorModal`;

var endWith = `          </div>
        </div>
            </div>
          </div>
        </div>
      </div>

      <StoryEditorModal`;

content = content.replace(endReplace, endWith);

fs.writeFileSync(file, content, 'utf8');
console.log("Sidebar restored successfully");
