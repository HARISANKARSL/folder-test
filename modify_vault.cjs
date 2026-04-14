const fs = require('fs');

const file = 'src/pages/Vault.tsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Add missing lucide imports (if any, although Plus is already imported)
// Wait, I just need to import the new components

const importStmt = `import { StoryEditorModal } from "@/components/vault/StoryEditorModal";
import { InstaCreateStoryModal } from "@/components/vault/InstaCreateStoryModal";
import { InstaStoryViewer } from "@/components/vault/InstaStoryViewer";`;

content = content.replace(/import \{ StoryEditorModal \} from "@\/components\/vault\/StoryEditorModal";/, importStmt);

// 2. Add the hooks
const hooksAnchor = `const [selectedItem, setSelectedItem] = useState<VaultFile | null>(null);`;
if (content.includes(hooksAnchor) && !content.includes('isInstaCreateOpen')) {
   const newHooks = `const [selectedItem, setSelectedItem] = useState<VaultFile | null>(null);
   const [isInstaCreateOpen, setIsInstaCreateOpen] = useState(false);
   const [isInstaViewerOpen, setIsInstaViewerOpen] = useState(false);
   const [selectedStoryUser, setSelectedStoryUser] = useState<any>(null);
   `;
   content = content.replace(hooksAnchor, newHooks);
} else {
   // Fallback hook replacement
   const altHookAnchor = `const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);`;
   const altHooks = `const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);
   const [isInstaCreateOpen, setIsInstaCreateOpen] = useState(false);
   const [isInstaViewerOpen, setIsInstaViewerOpen] = useState(false);
   const [selectedStoryUser, setSelectedStoryUser] = useState<any>(null);
   
   // Mock Data for Stories 
   const mockStories = [
     { id: 1, title: 'Summer Vacay', user: { name: 'Hari Sankar', initials: 'H', avatar: null }, hasUnseen: true },
     { id: 2, title: 'Wedding Memories', user: { name: 'Alice Smith', initials: 'AS', avatar: null }, hasUnseen: true },
     { id: 3, title: 'Family Dinner', user: { name: 'Uncle Bob', initials: 'UB', avatar: null }, hasUnseen: false },
   ];
   `;
   content = content.replace(altHookAnchor, altHooks);
}

// 3. Replace the `mainView === 'shared'` block
const extractSharedBlock = /{mainView === 'shared' && \([\s\S]*?(?=<\/div>\s*<\/div>\s*<\/div>\s*<StoryEditorModal)/;
const replacementBlock = `{mainView === 'shared' && (
               <div className="py-6 min-h-[500px]">
                  <div className="flex gap-4 overflow-x-auto pb-6 px-1 snap-x scrollbar-hide">
                      {/* Create Bubble */}
                      <div className="flex flex-col items-center gap-2 cursor-pointer snap-start min-w-[72px]" onClick={() => setIsInstaCreateOpen(true)}>
                         <div className="w-16 h-16 rounded-full border border-dashed border-primary/50 flex items-center justify-center bg-white/50 backdrop-blur-sm hover:bg-primary/5 transition-colors shadow-sm relative overflow-hidden">
                             <Plus className="w-6 h-6 text-primary absolute" />
                         </div>
                         <span className="text-xs font-semibold text-gray-700">Create</span>
                      </div>

                      {/* Story Bubbles */}
                      {mockStories.map(story => (
                         <div key={story.id} className="flex flex-col items-center gap-2 cursor-pointer snap-start min-w-[72px]" onClick={() => { setSelectedStoryUser(story); setIsInstaViewerOpen(true); }}>
                            <div className={\`w-16 h-16 rounded-full p-[2px] transition-transform hover:scale-105 \${story.hasUnseen ? 'bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500' : 'bg-gray-300'}\`}>
                               <div className="w-full h-full rounded-full border-[3px] border-white/90 bg-gray-100 flex items-center justify-center overflow-hidden">
                                  {story.user.avatar ? <img src={story.user.avatar} className="w-full h-full object-cover" /> : <span className="text-[17px] font-bold text-gray-700 leading-none">{story.user.initials}</span>}
                               </div>
                            </div>
                            <span className="text-xs font-medium text-gray-700 truncate w-full text-center px-1">{story.user.name.split(' ')[0]}</span>
                         </div>
                      ))}
                  </div>

                  {/* Optional Archival view for stories */}
                  <div className="mt-8 pt-8 border-t border-gray-100/50">
                     <div className="flex items-center justify-between px-2 mb-6">
                        <h3 className="text-[15px] font-semibold text-gray-500 uppercase tracking-wider">Your Story Archive</h3>
                        <Button variant="ghost" className="text-sm text-primary font-medium hover:bg-primary/5 px-3 h-8">View All</Button>
                     </div>
                     <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                         {[1,2,3,4].map(id => (
                            <div key={id} className="aspect-[9/16] rounded-xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-gray-200/60 shadow-sm relative overflow-hidden group cursor-pointer hover:border-primary/40 transition-colors">
                               <div className="absolute inset-0 flex items-center justify-center">
                                  <span className="text-xl opacity-20">Story {id}</span>
                               </div>
                               <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/50 to-transparent p-3 pt-8">
                                  <p className="text-white text-xs font-medium truncate">Yesterday</p>
                               </div>
                            </div>
                         ))}
                     </div>
                  </div>
               </div>
            )}
          </div>
        </div>
            </div>
          </div>
        </div>
      </div>

      <InstaCreateStoryModal isOpen={isInstaCreateOpen} onClose={() => setIsInstaCreateOpen(false)} />
      <InstaStoryViewer isOpen={isInstaViewerOpen} onClose={() => setIsInstaViewerOpen(false)} storyUser={selectedStoryUser} />`;

if (content.match(extractSharedBlock)) {
   content = content.replace(extractSharedBlock, replacementBlock);
   fs.writeFileSync(file, content, 'utf8');
   console.log("Vault modified with Insta Story components!");
} else {
   console.log("Could not find the shared view block to replace.");
}
