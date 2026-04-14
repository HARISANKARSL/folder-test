import { useMemo, useState, useRef, useEffect } from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import maleimg from '../treeStruture/assets/male.svg'
import femaleimg from '../treeStruture/assets/female.svg'
import NodeMenu from './NodeMenu';
import { AddFamilyMemberDialog } from '@/components/explore/AddFamilyMemberDialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { useSearch } from '@/contexts/SearchContext';
import { apiPost, apiGet, apiDelete, apiPatch } from '@/api/commonApi';
import { FAMILY_TREE_ENDPOINT } from '@/api/endpoint';
import { useToast } from "@/hooks/use-toast";
import { useToggle } from '@/contexts/ToggleContext';


// --- Configuration & Constants ---
const CONFIG = {
    cardWidth: 120,
    cardHeight: 160,
    minSibSpacing: 60,
    groupSpacing: 250,
    genSpacing: 280,
    colors: {
        maleBg: '#d1e5ffff',
        femaleBg: '#ffd6edff',
        maleBorder: '#3b82f6',
        femaleBorder: '#ec4899',
        rootBg: '#fffbeb',
        rootBorder: '#f59e0b',
        line: '#94a3b8',
        background: '#ffffff'
    }
};


// --- Helper Functions ---
const getTreeExtents = (node: any): { left: number, right: number } => {
    if (!node) return { left: CONFIG.cardWidth / 2, right: CONFIG.cardWidth / 2 };

    let left = CONFIG.cardWidth / 2;
    let right = CONFIG.cardWidth / 2;

    if (node?.spouses && node.spouses.length > 0) {
        const spouses = node.spouses;
        const mid = Math.floor(spouses.length / 2);
        const leftSpouses = spouses.slice(0, mid);
        const rightSpouses = spouses.slice(mid);

        // Right side simulation
        let currentRF = CONFIG.cardWidth / 2 + CONFIG.groupSpacing;
        let prevCE = 0; // Previous children right edge relative to node center
        let maxRE = CONFIG.cardWidth / 2;

        rightSpouses.forEach(s => {
            const sExt = getTreeExtents(s);
            const CcW = getChildrenWidth(s);
            let sx = currentRF + sExt.left - CONFIG.cardWidth / 2;
            const minSx = 2 * prevCE + CcW + CONFIG.minSibSpacing;
            sx = Math.max(sx, minSx);

            const midX = (sx + CONFIG.cardWidth / 2) / 2;
            const ce = midX + CcW / 2;
            maxRE = Math.max(maxRE, sx + sExt.right - CONFIG.cardWidth / 2, ce);
            prevCE = ce;
            currentRF = sx + sExt.right + CONFIG.groupSpacing - CONFIG.cardWidth / 2;
        });
        right = maxRE;

        // Left side simulation
        let currentLF = -CONFIG.cardWidth / 2 - CONFIG.groupSpacing;
        let prevLCE = 0; // Previous children left edge relative to node center
        let maxLE = CONFIG.cardWidth / 2;

        [...leftSpouses].reverse().forEach(s => {
            const sExt = getTreeExtents(s);
            const CcW = getChildrenWidth(s);
            let sx = currentLF - sExt.right + CONFIG.cardWidth / 2;
            const maxSx = 2 * prevLCE - CcW - 3 * CONFIG.minSibSpacing;
            sx = Math.min(sx, maxSx);

            const midX = (sx + CONFIG.cardWidth / 2) / 2;
            const ce = midX - CcW / 2;
            maxLE = Math.max(maxLE, Math.abs(sx - sExt.left + CONFIG.cardWidth / 2), Math.abs(ce));
            prevLCE = ce;
            currentLF = sx - sExt.left - CONFIG.groupSpacing + CONFIG.cardWidth / 2;
        });
        left = maxLE;
    }
    return { left, right };
};

const getChildrenWidth = (spouse: any): number => {
    if (!spouse?.children || spouse.children.length === 0) return 0;
    return spouse.children.reduce((acc, c, i) => acc + getTreeWidth(c) + (i > 0 ? CONFIG.minSibSpacing : 0), 0);
};

const getTreeWidth = (node: any): number => {
    const ext = getTreeExtents(node);
    return ext.left + ext.right;
};
// const initialFamilyData = {
//     "id": "P_a2def35d-f192-43b9-a29a-cdf3713635a7",
//     "name": "Agin pk",
//     "gender": "male",
//     "isRoot": true,
//     "parents": {
//         "mother": {
//             "id": "P_c4e6b944-67cb-4b10-8fb2-f2384e3eb9f8",
//             "name": "Sugina",
//             "gender": "female"
//         },
//         "father": {
//             "id": "P_239f669c-becb-433b-a075-3620e91a98bc",
//             "name": "ganeshan",
//             "gender": "male",
//             "siblings": [
//                 {
//                     "id": "P_2ce96533-6ad9-4afa-b29c-3a2ea69e2dbd",
//                     "name": "sreeja",
//                     "gender": "female",
//                     "spouses": [
//                         {
//                             "id": "P_814756a6-075b-496b-b58e-63f14461604b",
//                             "name": "chadhran",
//                             "gender": "male",
//                             "color": "hsl(152, 65%, 60%)",
//                             "children": []
//                         },
//                         {
//                             "id": "P_7b2ec85c-4ff6-4efb-8f9a-c909954507ef",
//                             "name": "Vinodh",
//                             "gender": "male",
//                             "color": "hsl(184, 65%, 60%)",
//                             "children": []
//                         }
//                     ]
//                 },
//                 {
//                     "id": "P_0fd52bfb-cba0-4451-94f6-36408e2967b8",
//                     "name": "uk",
//                     "gender": "male",
//                     "spouses": [
//                         {
//                             "id": "P_97a4f3b1-f880-4821-917d-edbdb92dd4d6",
//                             "name": "Prabhisha",
//                             "gender": "female",
//                             "color": "hsl(133, 65%, 60%)",
//                             "children": []
//                         }
//                     ]
//                 },
//                 {
//                     "id": "P_c7574816-05e6-467a-8ab9-88d42a720bc8",
//                     "name": "Unni",
//                     "gender": "male",
//                     "spouses": [
//                         {
//                             "id": "P_3fe0c825-cbed-4ca4-9e2a-4f6375acda2d",
//                             "name": "Lekha",
//                             "gender": "female",
//                             "color": "hsl(353, 65%, 60%)",
//                             "children": []
//                         }
//                     ]
//                 }
//             ],
//             "parents": {
//                 "mother": {
//                     "id": "P_4fe857c8-dc37-4bc8-a4d8-ba4a1cc2eae5",
//                     "name": "Santha",
//                     "gender": "female"
//                 },
//                 "father": {
//                     "id": "P_e9cedfb8-90f3-4b98-ba94-57e81640c191",
//                     "name": "Dhamu",
//                     "gender": "male"
//                 }
//             }
//         }
//     },
//     "spouses": [
//         {
//             "id": "UNKNOWN_SPOUSE__P_a2def35d-f192-43b9-a29a-cdf3713635a7",
//             "name": "",
//             "gender": "unknown",
//             "isUnknown": true,
//             "color": "hsl(132, 65%, 60%)",
//             "children": [
//                 {
//                     "id": "P_0f9b0cf7-de29-4a4e-8db3-c2f4769ee7e5",
//                     "name": "Rahul",
//                     "gender": "male"
//                 }
//             ]
//         }
//     ],
//     "siblings": [
//         {
//             "id": "P_041a4670-e596-4cab-b0e0-2fce73b04b8e",
//             "name": "sreedev",
//             "gender": "male"
//         }
//     ]
// };

const initialFamilyData =
{
    "id": "P_d866d6d9-a0bd-4f3c-b336-ed3c841a3740",
    "name": "Agin pk",
    "gender": "male",
    "isRoot": true,
    "parents": {
        "mother": {
            "id": "P_54173ec0-3418-4634-9de9-eacf00871212",
            "name": "sugina",
            "gender": "female"
        },
        "father": {
            "id": "P_9b95cb7b-fd3a-4cd6-b59d-a1b45eb5d6e9",
            "name": "ganeshan",
            "gender": "male",
            "siblings": [
                {
                    "id": "P_6604c8e9-2ace-4d24-9e40-4a8850f5fa62",
                    "name": "Unni",
                    "gender": "male",
                    "spouses": [
                        {
                            "id": "P_5600fc7d-142d-4e16-87d5-a84747854d94",
                            "name": "Lekha",
                            "gender": "female",
                            "color": "hsl(37, 65%, 60%)",
                            "children": []
                        }
                    ]
                }
            ],
            "parents": {
                "mother": {
                    "id": "P_e6b6334c-347a-441d-a7f3-c344d5e51e96",
                    "name": "santha",
                    "gender": "female"
                },
                "father": {
                    "id": "P_3ce83669-b473-4327-a922-eda741f9b0c2",
                    "name": "Dhamu",
                    "gender": "male"
                }
            }
        }
    },
    "spouses": [],
    "siblings": [
        {
            "id": "P_c8499240-1d8a-429a-b953-8da9072eb731",
            "name": "Sreedev",
            "gender": "male",
            "spouses": [
                {
                    "id": "P_4099ea34-ba5e-457f-8eac-95a3b1391310",
                    "name": "sreedevi",
                    "gender": "female",
                    "color": "hsl(130, 65%, 60%)",
                    "children": [
                        {
                            "id": "P_7744eef7-c892-4c20-8302-6db1bb222e2e",
                            "name": "child",
                            "gender": "female"
                        }
                    ]
                }
            ]
        }
    ]
}


const getAncTreeOffsets = (node, isFatherSide = false) => {
    if (!node) return { left: CONFIG.cardWidth / 2, right: CONFIG.cardWidth / 2 };

    const descExt = getTreeExtents(node);
    let left = descExt.left;
    let right = descExt.right;

    if (node.parents) {
        const father = node.parents.father;
        const mother = node.parents.mother;

        const fOffs = getAncTreeOffsets(father, true);
        const mOffs = getAncTreeOffsets(mother, false);

        // Sync with procAncestors parentDist math:
        const fExt = getTreeExtents(father);
        const mExt = getTreeExtents(mother);
        let fSibsW = 0;
        if (father && father.siblings) {
            father.siblings.forEach((sib, i) => { fSibsW += getTreeWidth(sib) + (i > 0 ? CONFIG.minSibSpacing : 0); });
        }
        let mSibsW = 0;
        if (mother && mother.siblings) {
            mother.siblings.forEach((sib, i) => { mSibsW += getTreeWidth(sib) + (i > 0 ? CONFIG.minSibSpacing : 0); });
        }

        const estPD = Math.max(
            CONFIG.cardWidth + CONFIG.minSibSpacing,
            fOffs.right + mOffs.left + CONFIG.minSibSpacing,
            (fExt.left + fExt.right + mExt.left + mExt.right + fSibsW + mSibsW) / 2 + CONFIG.minSibSpacing
        );

        left = Math.max(left, estPD / 2 + fOffs.left);
        right = Math.max(right, estPD / 2 + mOffs.right);
    }

    // Account for node's own siblings
    if (node?.siblings) {
        let sibsW = 0;
        node.siblings.forEach(s => {
            if (!s) return;
            sibsW += getTreeWidth(s) + CONFIG.minSibSpacing;
        });
        if (isFatherSide) {
            left += sibsW;
        } else {
            right += sibsW;
        }
    }

    return { left, right };
};

const getAncestorDepth = (data) => {
    if (!data || !data.parents) return 0;
    return 1 + Math.max(getAncestorDepth(data.parents.father), getAncestorDepth(data.parents.mother));
};

const MaleIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={CONFIG.colors.maleBorder} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 4 }}>
        <circle cx="10" cy="10" r="6" /><line x1="14.3" y1="5.7" x2="21" y2="1" /><polyline points="16 1 21 1 21 6" />
    </svg>
);

const FemaleIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={CONFIG.colors.femaleBorder} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 4 }}>
        <circle cx="12" cy="10" r="6" /><line x1="12" y1="16" x2="12" y2="23" /><line x1="8" y1="20" x2="16" y2="20" />
    </svg>
);

const FamilyNode = ({ x, y, name, gender, isAncestor, isRoot, onEdit, onAddParent, onAddSpouse, onAddChild, onDelete, isHighlighted, placeholderLabel, permissions, ...props }) => {
    const [zIndex, setZIndex] = useState(10);
    const isUnknown = !name; // Check if name is null or empty

    const userRole = localStorage?.getItem('familya_role');
    const isUser = userRole === 'user';

    const cardContent = (
        <div
            onClick={() => isUser && !isUnknown && onEdit && onEdit({ name, gender, isAncestor, isRoot, ...props })}
            style={{
                width: CONFIG.cardWidth,
                height: CONFIG.cardHeight,
                background: isUnknown ? '#e5e7eb' : (isRoot ? CONFIG.colors.rootBg : (gender === 'male' ? CONFIG.colors.maleBg : CONFIG.colors.femaleBg)),
                boxShadow: isHighlighted
                    ? '0 0 0 4px #fbbf24, 0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                    : (isRoot ? '0 12px 40px 0 rgba(251, 192, 45, 0.4)' : '0 8px 32px 0 rgba(31, 38, 135, 0.37)'),
                backdropFilter: 'blur(4px)',
                border: `2px ${isAncestor ? 'dashed' : 'solid'} ${isUnknown ? '#9ca3af' : (isRoot ? CONFIG.colors.rootBorder : (gender === 'male' ? CONFIG.colors.maleBorder : CONFIG.colors.femaleBorder))}`,
                borderColor: isHighlighted ? '#fbbf24' : undefined,
                borderRadius: '12px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '700',
                fontSize: '14px',
                color: isUnknown ? '#6b7280' : '#1e293b',
                transition: 'all 0.3s ease',
                cursor: isUser && !isUnknown ? 'pointer' : 'default',
                padding: '8px'
            }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                {isUnknown ? (
                    <div className="w-16 h-16 rounded-full bg-gray-300 flex items-center justify-center">
                        <span className="text-gray-500 text-3xl">?</span>
                    </div>
                ) : (
                    <img src={gender === 'male' ? maleimg : femaleimg} alt="" style={{ width: 66, height: 66, marginBottom: 4 }} />
                )}
            </div>
            <div style={{ textAlign: 'center', width: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {isUnknown ? (placeholderLabel || 'Unknown') : name}
            </div>
        </div>
    );

    return (
        <div
            style={{
                position: 'absolute',
                left: x,
                top: y,
                zIndex: isHighlighted ? 1000 : zIndex,
                transform: isHighlighted ? 'scale(1.1)' : 'scale(1)',
                transition: 'all 0.5s ease',
            }}
            onMouseEnter={() => setZIndex(100)}
            onMouseLeave={() => setZIndex(10)}
        >
            {isUnknown || !isUser ? cardContent : (
                <NodeMenu
                    nodeData={{ name, gender, isAncestor, isRoot, permissions, ...props }}
                    onAddParent={onAddParent}
                    onAddSpouse={onAddSpouse}
                    onAddChild={onAddChild}
                    onDelete={onDelete}
                >
                    {cardContent}
                </NodeMenu>
            )}
        </div>
    );
};

export default function FamilyTree({ selectedRecord, setIsMemberExist }: { selectedRecord?: any, setIsMemberExist?: any }) {
    const [zoom, setZoom] = useState(0.4);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const containerRef = useRef(null);
    const dragStart = useRef({ x: 0, y: 0 });

    const { setNodes, highlightedNodeId, setHighlightedNodeId, resetTrigger, setTotalMembers, setGenerationCount } = useSearch();
    const { isToggled } = useToggle();
    const { toast } = useToast();

    // Dialog State
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [dialogType, setDialogType] = useState<'parent' | 'spouse' | 'child' | 'root' | null>(null);
    const [selectedNode, setSelectedNode] = useState<any>(null);
    const [formData, setFormData] = useState<any>({});
    const [isEditMode, setIsEditMode] = useState(false);
    const [spouseData, setSpouseData] = useState<any[]>([]);
    const [childrenData, setChildrenData] = useState<any[]>([]);
    const [fixedGender, setFixedGender] = useState<'male' | 'female' | null>(null);
    console.log(fixedGender, "fixedGender")

    // Delete Confirmation State
    const [nodeToDelete, setNodeToDelete] = useState<any>(null);
    const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);

    // API Data
    const [familyData, setFamilyData] = useState<any>(null);
    const [familyKey, setFamilyKey] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchFamilyData = async () => {
        setLoading(true);
        try {
            let endpoint = FAMILY_TREE_ENDPOINT.TREE_DATAS;
            const userRole = localStorage?.getItem('familya_role');

            if (userRole !== 'user' && selectedRecord?.familyKey) {
                endpoint = `${FAMILY_TREE_ENDPOINT.TREE_DATA}${selectedRecord.familyKey}`;
            }

            const response: any = await apiGet(endpoint);
            // const response = initialFamilyData;
            console.log("Tree Data Response (initialFamilyData):", response);

            if (response && response.id) {
                setFamilyData(response);
                if (setIsMemberExist) setIsMemberExist(true);
                setFamilyKey("FAM_MOCK_123");
            } else if (response && response.tree) {
                setFamilyData(response.tree);
                if (response.familyKey) setFamilyKey(response.familyKey);
                if (setIsMemberExist) setIsMemberExist(true);
                if (response.stats) {
                    setTotalMembers(response.stats.totalMembers || 0);
                    setGenerationCount(response.stats.totalGenerations || 0);
                }
            } else if (response && response.data && response.data.tree) {
                setFamilyData(response.data.tree);
                if (response.data.familyKey) setFamilyKey(response.data.familyKey);
                if (setIsMemberExist) setIsMemberExist(true);
                if (response.data.stats) {
                    setTotalMembers(response.data.stats.totalMembers || 0);
                    setGenerationCount(response.data.stats.totalGenerations || 0);
                }
            } else {
                if (userRole === 'user') {
                    setIsDialogOpen(true);
                    setDialogType('root');
                    setFormData({});
                }
            }
        } catch (error) {
            console.error("Failed to fetch tree data", error);
            const userRole = localStorage?.getItem('familya_role');
            if (userRole === 'user') {
                setIsDialogOpen(true);
                setDialogType('root');
                setFormData({});
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFamilyData();
    }, [selectedRecord, isToggled]);

    const fetchRelativeContext = async (node: any, relation: string) => {
        try {
            const response: any = await apiGet(`${FAMILY_TREE_ENDPOINT.RELATIVE_CONTEXT}/${node.id}?relation=${relation}`);
            if (relation === 'spouse') {
                setChildrenData(response?.attachableChildren || []);
            } else if (relation === 'child') {
                setSpouseData(response?.spouses || []);
            }
        } catch (error) {
            console.error("Failed to fetch relative context:", error);
        }
    };

    const handleAddParent = (node) => {
        setSelectedNode(node);
        setDialogType('parent');

        let forcedGender: 'male' | 'female' | null = null;
        if (node.parents) {
            const father = node.parents.father;
            const mother = node.parents.mother;
            // Check if parent exists and is not a placeholder/unknown
            // Assuming "isUnknown" property or just checking existence if your data model relies on it.
            // The user prompt implies: "ganeshan have father"
            const hasFather = father && !father.isUnknown;
            const hasMother = mother && !mother.isUnknown;

            if (hasFather && !hasMother) forcedGender = 'female';
            else if (!hasFather && hasMother) forcedGender = 'male';
        }

        setFixedGender(forcedGender);
        setFormData(forcedGender ? { gender: forcedGender } : {});
        setIsEditMode(false);
        setIsDialogOpen(true);
        fetchRelativeContext(node, 'parent');
    };

    const handleAddSpouse = async (node) => {
        setSelectedNode(node);
        setDialogType('spouse');
        setFormData({});
        setFixedGender(null);
        setChildrenData([]);
        setIsEditMode(false);
        await fetchRelativeContext(node, 'spouse');
        setIsDialogOpen(true);
    };

    const handleAddChild = async (node) => {
        setSelectedNode(node);
        setDialogType('child');
        setFormData({});
        setFixedGender(null);
        setSpouseData([]);
        setIsEditMode(false);
        await fetchRelativeContext(node, 'child');
        setIsDialogOpen(true);
    };

    const handleDelete = (node) => {
        setNodeToDelete(node);
        setIsDeleteAlertOpen(true);
    };

    const confirmDelete = async () => {
        if (!nodeToDelete) return;
        try {
            const response = await apiDelete(`${FAMILY_TREE_ENDPOINT.FAMILY_RELATIVE_DELETE}/${nodeToDelete.id}`);
            if (response.success) {
                toast({ title: "Success", description: "Family member deleted successfully", variant: "success" });
                fetchFamilyData();
            } else {
                toast({
                    title: "Error",
                    description: response.error || response.message || "Failed to delete family member",
                    variant: "destructive"
                });
            }
        } catch (error) {
            console.error("Delete failed", error);
            toast({ title: "Error", description: "An unexpected error occurred", variant: "destructive" });
        } finally {
            setIsDeleteAlertOpen(false);
            setNodeToDelete(null);
        }
    };

    const handleEdit = async (node) => {
        try {
            const response = await apiGet(`${FAMILY_TREE_ENDPOINT.GET_BY_ID}/${node.id}`);
            if (response.success && response.person) {
                setFormData(response.person);
                setSelectedNode(node);
                setIsEditMode(true);
                setDialogType(null);
                setFixedGender(null);
                setIsDialogOpen(true);
            } else {
                toast({
                    title: "Error",
                    description: response.error || response.message || "Failed to load details",
                    variant: "destructive"
                });
            }
        } catch (error) {
            console.error("Failed to fetch node details:", error);
            toast({ title: "Error", description: "An unexpected error occurred", variant: "destructive" });
        }
    };

    const handleDialogSubmit = async (data) => {
        try {
            if (isEditMode) {
                const payload = {
                    familyKey: familyKey || '',
                    ...data
                };
                const response = await apiPatch(`${FAMILY_TREE_ENDPOINT.FAMILY_RELATIVE_UPDATE}/${selectedNode.id}`, payload);
                if (response.success) {
                    toast({ title: "Success", description: "Family member updated successfully", variant: "success" });
                    setIsDialogOpen(false);
                    fetchFamilyData();
                } else {
                    toast({
                        title: "Error",
                        description: response.error || response.message || "Update failed",
                        variant: "destructive"
                    });
                }
                return;
            }

            if (dialogType === 'root') {
                const response = await apiPost(FAMILY_TREE_ENDPOINT.FAMILY_CREATE, data);
                if (response.success) {
                    fetchFamilyData();
                    toast({ title: "Success", description: "Root person created successfully", variant: "success" });
                    setIsDialogOpen(false);
                } else {
                    toast({
                        title: "Error",
                        description: response.error || response.message || "Failed to create root person",
                        variant: "destructive"
                    });
                }
                return;
            }

            const payload: any = {
                familyKey: familyKey || 'FAM_d90eb249-eada-47ea-90d3-7e98888233eb',
                basePersonKey: selectedNode?.id,
                relation: dialogType,
                person: { ...data }
            };

            if (dialogType === 'spouse') {
                if (data.attachChildrenKeys && data.attachChildrenKeys.length > 0) {
                    payload.attachChildrenKeys = data.attachChildrenKeys;
                }
                if (data.partnerStartDate) {
                    payload.partnerStartDate = data.partnerStartDate;
                }
                delete payload.person.attachChildrenKeys;
                delete payload.person.partnerStartDate;
            } else if (dialogType === 'child') {
                if (data.withSpouseKey) {
                    payload.withSpouseKey = data.withSpouseKey;
                }
                delete payload.person.withSpouseKey;
            } else if (dialogType === 'parent') {
                payload.person.parentType = 'genetic';
            }

            const response = await apiPost(FAMILY_TREE_ENDPOINT.FAMILY_RELATIVE_CREATE, payload);
            if (response.success) {
                toast({ title: "Success", description: `${dialogType} added successfully`, variant: "success" });
                setIsDialogOpen(false);
                fetchFamilyData();
            } else {
                toast({
                    title: "Error",
                    description: response.error || response.message || "Operation failed",
                    variant: "destructive"
                });
            }
        } catch (error) {
            console.error("Operation failed", error);
            toast({ title: "Error", description: "An unexpected error occurred", variant: "destructive" });
        }
    };

    const layout = useMemo(() => {
        const dataToUse = familyData;
        if (!dataToUse) return { nodes: [], edges: [], minX: 0, minY: 0, width: 0, height: 0, unionBars: {} };

        const nodesMap = new Map();
        const edgesMap = new Map();

        const collisionGraph = new Map();

        const addNode = (node) => {
            if (!nodesMap.has(node.id)) nodesMap.set(node.id, node);
        };

        const addRelationship = (id1, id2) => {
            if (!id1 || !id2) return;
            if (!collisionGraph.has(id1)) collisionGraph.set(id1, new Set());
            if (!collisionGraph.has(id2)) collisionGraph.set(id2, new Set());
            collisionGraph.get(id1).add(id2);
            collisionGraph.get(id2).add(id1);
        };

        const addEdge = (edge) => {
            if (!edgesMap.has(edge.id)) edgesMap.set(edge.id, edge);
        };

        const unionBars = {};

        const gatherAllSiblings = (primary) => {
            const list = [];
            if (primary?.siblings) {
                primary.siblings.forEach(s => {
                    if (s && !list.find(x => x.id === s.id)) list.push(s);
                });
            }
            if (primary) list.push(primary);

            const parents = primary?.parents;
            if (parents) {
                if (parents.father?.spouses) {
                    parents.father.spouses.forEach(s => {
                        (s.children || []).forEach(c => {
                            if (c && !list.find(x => x.id === c.id)) {
                                list.push({ ...c, parentUnion: { father: parents.father, spouse: s } });
                            }
                        });
                    });
                }
                if (parents.mother?.spouses) {
                    parents.mother.spouses.forEach(s => {
                        (s.children || []).forEach(c => {
                            if (c && !list.find(x => x.id === c.id)) {
                                list.push({ ...c, parentUnion: { mother: parents.mother, spouse: s } });
                            }
                        });
                    });
                }
            }
            return list;
        };

        const allSiblings = gatherAllSiblings(dataToUse);
        const siblingOffsetGap = 400;
        const totalSibsW = allSiblings.reduce((acc, s, i) => acc + getTreeWidth(s) + (i < allSiblings.length - 1 ? siblingOffsetGap : 0), 0);

        const maxAncDepth = getAncestorDepth(dataToUse);
        const dynamicCenterX = Math.max(2000, totalSibsW / 2 + 1000);
        const dynamicCenterY = Math.max(600, (maxAncDepth * CONFIG.genSpacing) + 200);

        const centerX = dynamicCenterX;
        const centerY = dynamicCenterY;

        let curBaseX = centerX - totalSibsW / 2;
        const sibNodesCreatedMap = new Map();
        allSiblings.forEach((sibData) => {
            const ext = getTreeExtents(sibData);
            const sibX = curBaseX + ext.left - CONFIG.cardWidth / 2;
            const isRootNode = sibData.id === dataToUse.id;
            const sibNode = {
                id: sibData.id,
                name: sibData.name,
                gender: sibData.gender,
                x: sibX,
                y: centerY,
                width: CONFIG.cardWidth,
                height: CONFIG.cardHeight,
                isRoot: isRootNode,
                parents: dataToUse.parents,
                ...sibData
            };
            addNode(sibNode);
            addRelationship(dataToUse.id, sibData.id);
            sibNodesCreatedMap.set(sibNode.id, sibNode);
            curBaseX += (ext.left + ext.right) + siblingOffsetGap;
        });

        const groupVirtualChild = { x: centerX, y: centerY };

        const procAncestors = (childNode, data) => {
            if (!data || !data.parents) return;
            const { father, mother } = data.parents;
            if (!father || !mother) return;

            const fSpouses = father.spouses || [];
            const mSpouses = mother.spouses || [];

            const fOffs = getAncTreeOffsets(father, true);
            const mOffs = getAncTreeOffsets(mother, false);
            const fExt = getTreeExtents(father);
            const mExt = getTreeExtents(mother);

            const fSibs = (father?.siblings || []);
            const mSibs = (mother?.siblings || []);
            let fSibsW = 0;
            fSibs.forEach((sib, i) => {
                if (sib) fSibsW += getTreeWidth(sib) + (i > 0 ? CONFIG.minSibSpacing : 0);
            });
            let mSibsW = 0;
            mSibs.forEach((sib, i) => {
                if (sib) mSibsW += getTreeWidth(sib) + (i > 0 ? CONFIG.minSibSpacing : 0);
            });

            const focalSibs = data?.siblings || [];
            const primaryChildrenIds = [data?.id, ...focalSibs.map(s => s?.id)].filter(Boolean);

            // Distance needed between parents to avoid internal collisions
            const parentDist = Math.max(
                CONFIG.cardWidth + CONFIG.minSibSpacing,
                fOffs.right + mOffs.left + CONFIG.minSibSpacing,
                (fExt.left + fExt.right + mExt.left + mExt.right + fSibsW + mSibsW) / 2 + CONFIG.minSibSpacing
            );

            const py = childNode.y - CONFIG.genSpacing;

            // CRITICAL: Center parents exactly over the focal child (childNode.x)
            // This creates the straight vertical lineage line requested in the sketch.
            const fx = childNode.x - parentDist / 2 - CONFIG.cardWidth / 2;
            const mx = childNode.x + parentDist / 2 - CONFIG.cardWidth / 2;

            const fNode = { id: father.id, name: father.name, gender: father.gender, x: fx, y: py, isAncestor: true, width: CONFIG.cardWidth, height: CONFIG.cardHeight, ...father };
            const mNode = { id: mother.id, name: mother.name, gender: mother.gender, x: mx, y: py, isAncestor: true, width: CONFIG.cardWidth, height: CONFIG.cardHeight, ...mother };

            addNode(fNode);
            addNode(mNode);
            addRelationship(father.id, data.id);
            addRelationship(mother.id, data.id);
            addRelationship(father.id, mother.id);

            // Place focal siblings to the right of childNode block
            if (!data.isRoot) {
                let currentFocalSibX = childNode.x + getTreeWidth(data) + CONFIG.minSibSpacing;
                focalSibs.forEach(sib => {
                    if (!sib) return;
                    const sx = currentFocalSibX;
                    const sibNode = {
                        id: sib.id,
                        name: sib.name,
                        gender: sib.gender,
                        x: sx,
                        y: childNode.y,
                        width: CONFIG.cardWidth,
                        height: CONFIG.cardHeight,
                        parents: { father, mother },
                        ...sib
                    };
                    addNode(sibNode);
                    addRelationship(father.id, sib.id);
                    addRelationship(mother.id, sib.id);
                    procDescendants(sibNode, sib, sx, CONFIG.colors.line);
                    currentFocalSibX += getTreeWidth(sib) + CONFIG.minSibSpacing;
                });
            }

            let currentFSibX = fx - CONFIG.minSibSpacing;
            [...fSibs].reverse().forEach((sib) => {
                if (!sib) return;
                const sibW = getTreeWidth(sib);
                const sx = currentFSibX - sibW;
                const sibNode = { id: sib.id, name: sib.name, gender: sib.gender, x: sx, y: py, width: CONFIG.cardWidth, height: CONFIG.cardHeight, ...sib };
                addNode(sibNode);
                addRelationship(father.id, sib.id);
                procDescendants(sibNode, sib, sx, CONFIG.colors.line);
                currentFSibX = sx - CONFIG.minSibSpacing;
            });

            let currentMSibX = mx + CONFIG.cardWidth + CONFIG.minSibSpacing;
            mSibs.forEach((sib) => {
                if (!sib) return;
                const sx = currentMSibX;
                const sibNode = { id: sib.id, name: sib.name, gender: sib.gender, x: sx, y: py, width: CONFIG.cardWidth, height: CONFIG.cardHeight, ...sib };
                addNode(sibNode);
                addRelationship(mother.id, sib.id);
                procDescendants(sibNode, sib, sx, CONFIG.colors.line);
                currentMSibX += getTreeWidth(sib) + CONFIG.minSibSpacing;
            });

            const generationUnions = [];
            generationUnions.push({ id: `uni-${father.id}-${mother.id}`, p1: fNode, p2: mNode, color: CONFIG.colors.line, children: primaryChildrenIds });

            let currentLeftEdge = fx - CONFIG.minSibSpacing;
            fSpouses.filter(s => s && s.id !== mother.id).forEach((s) => {
                const totalFamilyW = getTreeWidth(s);
                const blockStart = currentLeftEdge - totalFamilyW;
                const sx = blockStart;
                const sNode = { id: s.id, name: s.name, gender: s.gender, x: sx, y: py, width: CONFIG.cardWidth, height: CONFIG.cardHeight, ...s };
                addNode(sNode);
                procDescendants(sNode, s, sx, s.color || CONFIG.colors.line);

                if (s.children) {
                    let childrenW = 0;
                    s.children.forEach((c, i) => {
                        if (c) childrenW += getTreeWidth(c) + (i > 0 ? CONFIG.minSibSpacing : 0);
                    });
                    const midX = (fNode.x + sNode.x + CONFIG.cardWidth) / 2;
                    let childX = midX - childrenW / 2;
                    s.children.forEach((c) => {
                        if (!c) return;
                        if (c.id === data?.id) {
                            childX += getTreeWidth(c) + CONFIG.minSibSpacing;
                            return;
                        }
                        const cNode = {
                            id: c.id,
                            name: c.name,
                            gender: c.gender,
                            x: childX,
                            y: childNode.y,
                            width: CONFIG.cardWidth,
                            height: CONFIG.cardHeight,
                            parents: {
                                father: father.gender === 'male' ? father : s,
                                mother: father.gender === 'female' ? father : s
                            },
                            ...c
                        };
                        addNode(cNode);
                        procDescendants(cNode, c, childX, s.color || CONFIG.colors.line);
                        childX += getTreeWidth(c) + CONFIG.minSibSpacing;
                    });
                }
                generationUnions.push({ id: `uni-${father.id}-${s.id}`, p1: fNode, p2: sNode, color: s.color || CONFIG.colors.line, children: (s.children || []).filter(Boolean).map(c => c.id) });
                currentLeftEdge = blockStart - CONFIG.groupSpacing;
            });

            let currentRightEdge = mx + CONFIG.cardWidth + CONFIG.minSibSpacing;
            mSpouses.filter(s => s && s.id !== father.id).forEach((s) => {
                const totalFamilyW = getTreeWidth(s);
                const sx = currentRightEdge;
                const sNode = { id: s.id, name: s.name, gender: s.gender, x: sx, y: py, width: CONFIG.cardWidth, height: CONFIG.cardHeight, ...s };
                addNode(sNode);
                procDescendants(sNode, s, sx, s.color || CONFIG.colors.line);

                if (s.children) {
                    let childrenW = 0;
                    s.children.forEach((c, i) => {
                        if (c) childrenW += getTreeWidth(c) + (i > 0 ? CONFIG.minSibSpacing : 0);
                    });
                    const midX = (mNode.x + sNode.x + CONFIG.cardWidth) / 2;
                    let childX = midX - childrenW / 2;
                    s.children.forEach((c) => {
                        if (!c) return;
                        const cNode = {
                            id: c.id,
                            name: c.name,
                            gender: c.gender,
                            x: childX,
                            y: childNode.y,
                            width: CONFIG.cardWidth,
                            height: CONFIG.cardHeight,
                            parents: {
                                father: mother.gender === 'male' ? mother : s,
                                mother: mother.gender === 'female' ? mother : s
                            },
                            ...c
                        };
                        addNode(cNode);
                        procDescendants(cNode, c, childX, s.color || CONFIG.colors.line);
                        childX += getTreeWidth(c) + CONFIG.minSibSpacing;
                    });
                }
                generationUnions.push({ id: `uni-${mother.id}-${s.id}`, p1: mNode, p2: sNode, color: s.color || CONFIG.colors.line, children: (s.children || []).filter(Boolean).map(c => c.id) });
                currentRightEdge += (totalFamilyW + CONFIG.groupSpacing);
            });

            generationUnions.forEach((u, idx) => {
                const yOff = (idx - (generationUnions.length - 1) / 2) * 20;
                const unionY = py + CONFIG.cardHeight / 2 + yOff;

                // 1. Parent horizontal line
                addEdge({
                    id: `p-uni-${u.id}`,
                    d: `M ${u.p1.x + CONFIG.cardWidth / 2} ${unionY} H ${u.p2.x + CONFIG.cardWidth / 2}`,
                    color: u.color
                });

                // 2. Parent vertical stubs to the union line
                [u.p1, u.p2].forEach(p => {
                    addEdge({
                        id: `stub-${u.id}-${p.id}`,
                        d: `M ${p.x + CONFIG.cardWidth / 2} ${p.y + CONFIG.cardHeight} V ${unionY}`,
                        color: u.color
                    });
                });

                // 3. Drop to sibling bar and sibling bar itself
                if (u.children.length > 0) {
                    const midX = (u.p1.x + u.p2.x + CONFIG.cardWidth) / 2;
                    const sibY = py + CONFIG.cardHeight + 60 + yOff;

                    addEdge({
                        id: `v-drop-${u.id}`,
                        d: `M ${midX} ${unionY} V ${sibY}`,
                        color: u.color
                    });

                    let minCX = Infinity;
                    let maxCX = -Infinity;
                    const cNodes = [];
                    u.children.forEach(cid => {
                        const cn = nodesMap.get(cid);
                        if (cn && Math.abs(cn.y - childNode.y) < 1) {
                            minCX = Math.min(minCX, cn.x);
                            maxCX = Math.max(maxCX, cn.x);
                            cNodes.push(cn);
                        }
                    });

                    if (cNodes.length > 0) {
                        addEdge({
                            id: `h-sib-${u.id}`,
                            d: `M ${Math.min(minCX + CONFIG.cardWidth / 2, midX)} ${sibY} H ${Math.max(maxCX + CONFIG.cardWidth / 2, midX)}`,
                            color: u.color
                        });
                        cNodes.forEach(cn => {
                            addEdge({
                                id: `v-c-${u.id}-${cn.id}`,
                                d: `M ${cn.x + CONFIG.cardWidth / 2} ${sibY} V ${cn.y}`,
                                color: u.color
                            });
                        });
                    }
                }
                u.y = unionY;
            });

            generationUnions.forEach(u => {
                u.children.forEach(childId => { unionBars[childId] = u.y; });
            });

            procAncestors({ ...fNode, x: fNode.x + CONFIG.cardWidth / 2 }, father);
            procAncestors({ ...mNode, x: mNode.x + CONFIG.cardWidth / 2 }, mother);
        };

        const procDescendants = (pNode, pData, levelColor) => {
            if (!pData || !pData.spouses || pData.spouses.length === 0) return;

            const spouses = pData.spouses;
            const mid = Math.floor(spouses.length / 2);
            const leftSpouses = spouses.slice(0, mid);
            const rightSpouses = spouses.slice(mid);

            const drawSpouse = (s, idx, isLeft) => {
                const sExt = getTreeExtents(s);
                const spouseChildrenWidth = getChildrenWidth(s);
                const familyW = Math.max(sExt.left + sExt.right, spouseChildrenWidth);

                const offset = isLeft ? -(sExt.right + CONFIG.cardWidth / 2 + CONFIG.groupSpacing) : (sExt.left + CONFIG.cardWidth / 2 + CONFIG.groupSpacing);
                // This is a bit simplified, we need to track cumulative offset
                // Let's use a different approach inside the main loop
            };

            // Improved balanced placement with collision prevention
            const allSpouseData: any[] = [];

            // Left spouses placement
            let currentLF = -CONFIG.cardWidth / 2 - CONFIG.groupSpacing;
            let prevLCE = 0;
            [...leftSpouses].reverse().forEach(s => {
                const sExt = getTreeExtents(s);
                const CcW = getChildrenWidth(s);
                let sx = currentLF - sExt.right + CONFIG.cardWidth / 2;
                const maxSx = 2 * prevLCE - CcW - 3 * CONFIG.minSibSpacing;
                sx = Math.min(sx, maxSx);

                allSpouseData.push({ s, sx: pNode.x + sx, sExt, isLeft: true });

                const midX = (sx + CONFIG.cardWidth / 2) / 2;
                prevLCE = midX - CcW / 2;
                currentLF = sx - sExt.left - CONFIG.groupSpacing + CONFIG.cardWidth / 2;
            });

            // Right spouses placement
            let currentRF = CONFIG.cardWidth / 2 + CONFIG.groupSpacing;
            let prevRCE = 0;
            rightSpouses.forEach(s => {
                const sExt = getTreeExtents(s);
                const CcW = getChildrenWidth(s);
                let sx = currentRF + sExt.left - CONFIG.cardWidth / 2;
                const minSx = 2 * prevRCE + CcW + CONFIG.minSibSpacing;
                sx = Math.max(sx, minSx);

                allSpouseData.push({ s, sx: pNode.x + sx, sExt, isLeft: false });

                const midX = (sx + CONFIG.cardWidth / 2) / 2;
                prevRCE = midX + CcW / 2;
                currentRF = sx + sExt.right + CONFIG.groupSpacing - CONFIG.cardWidth / 2;
            });

            allSpouseData.forEach(({ s, sx, sExt }, idx) => {
                if (!s) return;
                const sNode = { id: s.id, name: s.name, gender: s.gender, x: sx, y: pNode.y, width: CONFIG.cardWidth, height: CONFIG.cardHeight, ...s };
                addNode(sNode);
                addRelationship(pNode.id, s.id);

                const yOff = (idx - (spouses.length - 1) / 2) * 25;
                const unionY = pNode.y + CONFIG.cardHeight / 2 + yOff;
                const sibY = pNode.y + CONFIG.cardHeight + 40 + yOff;

                // Parent connection - Using Direct horizontal line where possible
                addEdge({ id: `uni-h-${pNode.id}-${s.id}`, d: `M ${pNode.x + CONFIG.cardWidth / 2} ${unionY} H ${sx + CONFIG.cardWidth / 2}`, color: s.color || levelColor });
                addEdge({ id: `stub-p-${pNode.id}-${s.id}`, d: `M ${pNode.x + CONFIG.cardWidth / 2} ${pNode.y + CONFIG.cardHeight} V ${unionY}`, color: s.color || levelColor });
                addEdge({ id: `stub-s-${s.id}`, d: `M ${sx + CONFIG.cardWidth / 2} ${pNode.y + CONFIG.cardHeight} V ${unionY}`, color: s.color || levelColor });

                if (s.children && s.children.length > 0) {
                    const midX = (pNode.x + sx + CONFIG.cardWidth) / 2;
                    addEdge({ id: `v-drop-${pNode.id}-${s.id}`, d: `M ${midX} ${unionY} V ${sibY}`, color: s.color || levelColor });

                    let minCX = Infinity;
                    let maxCX = -Infinity;
                    const cNodes: any[] = [];
                    const spouseChildrenWidth = getChildrenWidth(s);
                    let childX = midX - spouseChildrenWidth / 2;

                    (s.children || []).forEach(c => {
                        if (!c) return;
                        const cExt = getTreeExtents(c);
                        const cX = childX + cExt.left - CONFIG.cardWidth / 2;
                        const cNode = {
                            id: c.id,
                            name: c.name,
                            gender: c.gender,
                            x: cX,
                            y: pNode.y + CONFIG.genSpacing,
                            width: CONFIG.cardWidth,
                            height: CONFIG.cardHeight,
                            parents: {
                                father: pNode.gender === 'male' ? pNode : s,
                                mother: pNode.gender === 'female' ? pNode : s
                            },
                            ...c
                        };
                        addNode(cNode);
                        addRelationship(pNode.id, c.id);
                        addRelationship(s.id, c.id);
                        minCX = Math.min(minCX, cX);
                        maxCX = Math.max(maxCX, cX);
                        cNodes.push(cNode);

                        procDescendants(cNode, c, s.color || levelColor);
                        childX += (cExt.left + cExt.right) + CONFIG.minSibSpacing;
                    });

                    addEdge({
                        id: `h-sib-${pNode.id}-${s.id}`,
                        d: `M ${Math.min(minCX + CONFIG.cardWidth / 2, midX)} ${sibY} H ${Math.max(maxCX + CONFIG.cardWidth / 2, midX)}`,
                        color: s.color || levelColor
                    });
                    cNodes.forEach(cn => {
                        if (cn) addEdge({ id: `v-c-${cn.id}`, d: `M ${cn.x + CONFIG.cardWidth / 2} ${sibY} V ${cn.y}`, color: s.color || levelColor });
                    });
                }
            });
        };

        // Center ancestors directly over the root node's horizontal center
        const rootNodeInMap = nodesMap.get(dataToUse.id);
        if (rootNodeInMap) {
            procAncestors({ x: rootNodeInMap.x + CONFIG.cardWidth / 2, y: rootNodeInMap.y }, dataToUse);
        } else {
            procAncestors({ x: centerX, y: centerY }, dataToUse);
        }

        allSiblings.forEach(sibData => {
            if (!sibData) return;
            const sibNode = nodesMap.get(sibData.id);
            if (sibNode) {
                procDescendants(sibNode, sibData, CONFIG.colors.line);
            }
        });

        const nodes = Array.from(nodesMap.values());
        const edges = Array.from(edgesMap.values());

        const minX = Math.min(...nodes.map(n => n.x)) - 500;
        const minY = Math.min(...nodes.map(n => n.y)) - 500;
        const maxX = Math.max(...nodes.map(n => n.x + CONFIG.cardWidth)) + 500;
        const maxY = Math.max(...nodes.map(n => n.y + CONFIG.cardHeight)) + 500;

        return { nodes, edges, minX, minY, width: maxX - minX, height: maxY - minY, unionBars };
    }, [familyData]);

    useEffect(() => {
        const contextNodes = layout.nodes.map(n => ({
            id: n.id,
            data: { name: n.name },
            ...n
        }));
        setNodes(contextNodes);
    }, [layout, setNodes]);

    useEffect(() => {
        if (highlightedNodeId && containerRef.current) {
            const node = layout.nodes.find(n => n.id === highlightedNodeId);
            if (node) {
                const { width, height } = containerRef.current.getBoundingClientRect();
                const targetZoom = 1;
                const nodeCenterX = (node.x - layout.minX) + CONFIG.cardWidth / 2;
                const nodeCenterY = (node.y - layout.minY) + CONFIG.cardHeight / 2;
                const screenCenterX = width / 2;
                const screenCenterY = height / 2;
                const newPanX = screenCenterX - (nodeCenterX * targetZoom);
                const newPanY = screenCenterY - (nodeCenterY * targetZoom);
                setZoom(targetZoom);
                setPan({ x: newPanX, y: newPanY });
            }
        }
    }, [highlightedNodeId, layout]);

    useEffect(() => {
        if (containerRef.current && !highlightedNodeId) {
            const { width, height } = containerRef.current.getBoundingClientRect();
            const rootNode = layout.nodes.find(n => n.isRoot);

            // If this was triggered by a reset, force zoom out
            const targetZoom = resetTrigger > 0 ? 0.4 : zoom;
            if (resetTrigger > 0) {
                setZoom(0.4);
            }

            if (rootNode) {
                setPan({
                    x: (width / 2) - ((rootNode.x - layout.minX) * targetZoom) - (CONFIG.cardWidth / 2 * targetZoom),
                    y: (height / 2) - ((rootNode.y - layout.minY) * targetZoom) - (CONFIG.cardHeight / 2 * targetZoom)
                });
            } else {
                setPan({
                    x: (width / 2) - ((layout.width / 2) * targetZoom) - (layout.minX * targetZoom),
                    y: (height / 2) - ((layout.height / 2) * targetZoom) - (layout.minY * targetZoom)
                });
            }
        }
    }, [layout, highlightedNodeId, resetTrigger]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const handleWheel = (e: WheelEvent) => {
            if (isDialogOpen || isDeleteAlertOpen) return;
            if (e.ctrlKey) {
                e.preventDefault();
                const zoomSpeed = 0.001;
                const delta = -e.deltaY;
                const scaleFactor = Math.pow(1.1, delta / 100);

                const newZoom = Math.min(Math.max(zoom * scaleFactor, 0.2), 2);

                if (newZoom !== zoom) {
                    const rect = container.getBoundingClientRect();
                    const mouseX = e.clientX - rect.left;
                    const mouseY = e.clientY - rect.top;

                    // Calculate mouse position in "world" space (before the new zoom)
                    const worldX = (mouseX - pan.x) / zoom;
                    const worldY = (mouseY - pan.y) / zoom;

                    // Calculate new pan to keep world position under mouse stationary
                    const newPanX = mouseX - worldX * newZoom;
                    const newPanY = mouseY - worldY * newZoom;

                    setZoom(newZoom);
                    setPan({ x: newPanX, y: newPanY });
                }
            }
        };

        container.addEventListener('wheel', handleWheel, { passive: false });
        return () => container.removeEventListener('wheel', handleWheel);
    }, [zoom, pan, isDialogOpen, isDeleteAlertOpen]);

    const onMouseDown = (e) => {
        if (isDialogOpen || isDeleteAlertOpen) return;
        setIsDragging(true);
        dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
    };

    const onMouseMove = (e) => {
        if (isDragging && !isDialogOpen && !isDeleteAlertOpen) {
            setPan({
                x: e.clientX - dragStart.current.x,
                y: e.clientY - dragStart.current.y
            });
        }
    };

    const onMouseUp = () => setIsDragging(false);

    return (
        <div ref={containerRef} style={{
            width: '100%',
            height: '100%',
            overflow: 'hidden',
            position: 'relative',
            cursor: isDragging ? 'grabbing' : 'grab',
            background: `white`
        }}
            onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseUp}>

            <div style={{ position: 'absolute', top: 15, right: 30, zIndex: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', flexDirection: 'row', gap: 8, padding: '8px', background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(4px)', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', border: '1px solid rgba(0,0,0,0.05)' }}>
                    <button onClick={() => setZoom(z => Math.min(z + 0.1, 2))} style={{ ...btnS, padding: '8px' }} title="Zoom In">
                        <ZoomIn size={20} />
                    </button>
                    <button onClick={() => setZoom(z => Math.max(z - 0.1, 0.2))} style={{ ...btnS, padding: '8px' }} title="Zoom Out">
                        <ZoomOut size={20} />
                    </button>
                    <div style={{ height: '1px', background: 'rgba(0,0,0,0.05)', margin: '4px 0' }} />
                    <button onClick={() => { setZoom(0.6); setPan({ x: 0, y: 0 }); }} style={{ ...btnS, padding: '8px' }} title="Reset View">
                        <RotateCcw size={20} />
                    </button>
                </div>
            </div>

            <div style={{
                position: 'absolute', transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: '0 0', transition: isDragging ? 'none' : 'transform 0.1s ease-out'
            }}>
                <div style={{ position: 'absolute', left: -layout.minX, top: -layout.minY }}>
                    <svg style={{
                        position: 'absolute',
                        left: layout.minX,
                        top: layout.minY,
                        width: layout.width,
                        height: layout.height,
                        pointerEvents: 'none',
                        overflow: 'visible'
                    }}
                        viewBox={`${layout.minX} ${layout.minY} ${layout.width} ${layout.height}`}
                    >
                        {layout.edges.map(e => <path key={e.id} d={e.d} stroke={e.color} strokeWidth="3" fill="none" strokeDasharray={e.dash} strokeLinecap="round" />)}
                    </svg>
                    {layout.nodes.map(n => (
                        <FamilyNode
                            key={`${n.id}-${n.x}-${n.y}`}
                            {...n}
                            onAddParent={handleAddParent}
                            onAddSpouse={handleAddSpouse}
                            onAddChild={handleAddChild}
                            onDelete={handleDelete}
                            onEdit={handleEdit}
                            isHighlighted={n.id === highlightedNodeId}
                        />
                    ))}
                </div>
            </div>

            <AddFamilyMemberDialog
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                onSubmit={handleDialogSubmit}
                relationType={dialogType}
                id={selectedNode?.id}
                formData={formData}
                setFormData={setFormData}
                isEditMode={isEditMode}
                spouses={spouseData}
                children={childrenData}
                fixedGender={fixedGender}
            />

            <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete
                            <span className="font-bold text-foreground"> {nodeToDelete?.name} </span>
                            and remove them from the family tree.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}

const btnS = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '8px',
    border: '1px solid rgba(0,0,0,0.05)',
    backgroundColor: '#fff',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
    color: '#475569'
};

