import { useMemo, useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ZoomIn, ZoomOut, RotateCcw, Upload, Download, Loader2, Search, ChevronLeft, ChevronRight, Layers, Users, Maximize, Minimize, Heart, Check, Plus, User } from 'lucide-react';
import { cn } from "@/lib/utils";
import { RxPerson } from 'react-icons/rx';

import maleimg from '../treeStruture/assets/male.svg'
import femaleimg from '../treeStruture/assets/female.svg'
import NodeMenu from './NodeMenu';
import { AddFamilyMemberDialog } from '@/components/explore/AddFamilyMemberDialog';
import { Input } from "@/components/ui/input";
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
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Country, State } from 'country-state-city';

import { useSearch } from '@/contexts/SearchContext';
import { apiGet, apiPost, apiDelete, apiPatch, apiDownload } from '@/api/commonApi';
import { FAMILY_TREE_ENDPOINT } from '@/api/endpoint';
import { useToast } from "@/hooks/use-toast";
import { useToggle } from '@/contexts/ToggleContext';
import { usePortalTheme } from '@/contexts/PortalThemeContext';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

const cleanIdForBackend = (id: string | null | undefined): string | undefined => {
    if (typeof id !== 'string') return id || undefined;
    return id.replace(/\(\d+\)$/, '');
};

// --- Configuration & Constants ---
const CONFIG = {
    cardWidth: 165,
    cardHeight: 190,
    minSibSpacing: 40,      // Enough horizontal gap to prevent child overlaps
    groupSpacing: 50,       // Minimal spouse gap — short bridge line
    genSpacing: 400,        // Tall enough so children don't overlap parents
    colors: {
        maleBg: '#ffffff',
        femaleBg: '#ffffff',
        maleBorder: '#3b82f6',
        femaleBorder: '#ec4899',
        rootBg: '#fef3c7',
        rootBorder: '#10b981',
        line: '#4a5568',
        background: '#ffffff'
    }
};


const getTreeExtents = (node: any, visited = new Set()): { left: number, right: number } => {
    if (!node || visited.has(node.id)) return { left: CONFIG.cardWidth / 2, right: CONFIG.cardWidth / 2 };
    visited.add(node.id);

    const sideBuffer = 8; // Minimal buffer for tight but non-overlapping layout
    let left = CONFIG.cardWidth / 2 + sideBuffer;
    let right = CONFIG.cardWidth / 2 + sideBuffer;

    if (node?.spouses && node.spouses.length > 0) {
        const spouses = node.spouses;
        const mid = Math.floor(spouses.length / 2);
        const leftSpouses = spouses.slice(0, mid);
        const rightSpouses = spouses.slice(mid);

        // Right side simulation
        let curRX = 0;
        let prevExtRight = CONFIG.cardWidth / 2;
        rightSpouses.forEach(s => {
            const sExt = getTreeExtents(s, visited);
            const ccW = getChildrenWidth(s, visited);
            const gap = CONFIG.groupSpacing;

            // Stride based only on extents — children spread below, NOT between parents
            const stride = prevExtRight + gap + sExt.left;

            const prevRX = curRX;
            curRX += stride;

            const spouseRightEdge = curRX + sExt.right;
            // Children are centered under midpoint; account for their half-width extending right/left
            const midPointX = (prevRX + curRX) / 2;
            const childrenHalf = ccW / 2;
            right = Math.max(right, spouseRightEdge, midPointX + childrenHalf);
            if (midPointX - childrenHalf < 0) {
                left = Math.max(left, -(midPointX - childrenHalf));
            }

            prevExtRight = sExt.right;
        });

        let curLX = 0;
        let prevExtLeft = CONFIG.cardWidth / 2;
        [...leftSpouses].reverse().forEach(s => {
            const sExt = getTreeExtents(s, visited);
            const ccW = getChildrenWidth(s, visited);
            const gap = CONFIG.groupSpacing;

            // Stride based only on extents — children spread below, NOT between parents
            const stride = prevExtLeft + gap + sExt.right;

            const prevLX = curLX;
            curLX -= stride;

            const spouseLeftEdge = -curLX + sExt.left;
            const midPointX = (prevLX + curLX) / 2;
            const childrenHalf = ccW / 2;
            left = Math.max(left, spouseLeftEdge, -(midPointX) + childrenHalf);
            if (-midPointX - childrenHalf < 0) {
                right = Math.max(right, midPointX + childrenHalf);
            }

            prevExtLeft = sExt.left;
        });
    }
    visited.delete(node.id);
    return { left, right };
};

const getChildrenWidth = (spouse: any, visited = new Set()): number => {
    if (!spouse?.children || spouse.children.length === 0) return 0;
    return spouse.children.reduce((acc, c, i) => acc + getTreeWidth(c, visited) + (i > 0 ? CONFIG.minSibSpacing : 0), 0);
};

const getTreeWidth = (node: any, visited = new Set()): number => {
    const ext = getTreeExtents(node, visited);
    return ext.left + ext.right;
};
// const initialFamilyData =
// {
//     "id": "P_d77e2228-cca0-4043-b67c-61ad2c4dabd7",
//     "name": "Agin pk",
//     "gender": "male",
//     "birthYear": null,
//     "deathYear": null,
//     "imageOwnerId": null,
//     "isRoot": true,
//     "parents": {
//         "mother": {
//             "id": "P_a461ec1b-d7a9-43b2-b9ef-2e4bf2f29d5b",
//             "name": "Sugina",
//             "gender": "female",
//             "birthYear": null,
//             "deathYear": null,
//             "imageOwnerId": null,
//             "hasHiddenRelatives": false
//         },
//         "father": {
//             "id": "P_0202c1f9-7189-490a-99f4-9d79b00e7ecc",
//             "name": "ganeshan",
//             "gender": "male",
//             "birthYear": null,
//             "deathYear": null,
//             "imageOwnerId": null,
//             "siblings": [
//                 {
//                     "id": "P_a4effaba-e482-4bbf-88e3-5166e5e49d43",
//                     "name": "child5",
//                     "gender": "male",
//                     "birthYear": null,
//                     "deathYear": null,
//                     "imageOwnerId": null,
//                     "spouses": [
//                         {
//                             "id": "P_71dc20e0-c159-4787-b26e-db64fe797bff",
//                             "name": "child 1",
//                             "gender": "female",
//                             "birthYear": null,
//                             "deathYear": null,
//                             "imageOwnerId": null,
//                             "color": "hsl(1, 65%, 60%)",
//                             "children": [],
//                             "hasHiddenRelatives": false
//                         }
//                     ],
//                     "hasHiddenRelatives": false
//                 }
//             ],
//             "parents": {
//                 "mother": {
//                     "id": "P_27831ef3-e930-40fc-9ddf-d5f5104da6f3",
//                     "name": "spouse2",
//                     "gender": "female",
//                     "birthYear": null,
//                     "deathYear": null,
//                     "imageOwnerId": null,
//                     "hasHiddenRelatives": false
//                 },
//                 "father": {
//                     "id": "P_d0b0eebf-ac59-4c05-83aa-62901efae336",
//                     "name": "test 1",
//                     "gender": "male",
//                     "birthYear": null,
//                     "deathYear": null,
//                     "imageOwnerId": null,
//                     "hasHiddenRelatives": false
//                 }
//             },
//             "hasHiddenRelatives": false
//         }
//     },
//     "spouses": [
//         {
//             "id": "UNKNOWN_SPOUSE__P_d77e2228-cca0-4043-b67c-61ad2c4dabd7",
//             "name": "",
//             "gender": "unknown",
//             "isUnknown": true,
//             "color": "hsl(228, 65%, 60%)",
//             "children": [
//                 {
//                     "id": "P_71dc20e0-c159-4787-b26e-db64fe797bff(1)",
//                     "name": "child 1",
//                     "gender": "female",
//                     "birthYear": null,
//                     "deathYear": null,
//                     "imageOwnerId": null,
//                     "spouses": [
//                         {
//                             "id": "P_a4effaba-e482-4bbf-88e3-5166e5e49d43(1)",
//                             "name": "child5",
//                             "gender": "male",
//                             "birthYear": null,
//                             "deathYear": null,
//                             "imageOwnerId": null,
//                             "color": "hsl(25, 65%, 60%)",
//                             "children": [],
//                             "hasHiddenRelatives": false
//                         }
//                     ],
//                     "hasHiddenRelatives": false
//                 }
//             ],
//             "hasHiddenRelatives": false
//         }
//     ],
//     "siblings": [],
//     "hasHiddenRelatives": false
// }

// const initialFamilyData =
// {
//     "id": "P_57217b40-1e34-4047-a6ca-21f76c7a3800",
//     "name": "Raman Kumar",
//     "gender": "male",
//     "isRoot": true,
//     "parents": {
//         "father": {
//             "id": "P_db397a8c-c25e-4af7-bb75-4dc8513d9b0e",
//             "name": "Raman Kumar's father",
//             "gender": "male",
//             "spouses": [
//                 {
//                     "id": "P_5c9da2aa-78cf-429b-a65a-84b836d643c7",
//                     "name": "W1",
//                     "gender": "female",
//                     "color": "hsl(334, 65%, 60%)",
//                     "children": [
//                         {
//                             "id": "P_a260c709-5a01-4981-9368-5528ea20ebd6",
//                             "name": "C1",
//                             "gender": "male",
//                             "hasHiddenRelatives": false
//                         }
//                     ],
//                     "hasHiddenRelatives": true
//                 }
//             ],
//             "hasHiddenRelatives": false
//         },
//         "mother": {
//             "id": "P_0aa3f897-cf00-4806-8fa8-69fe29311556",
//             "name": "Raman Kumar's mother",
//             "gender": "female",
//             "hasHiddenRelatives": false
//         }
//     },
//     "spouses": [
//         {
//             "id": "P_f8504a8e-22c3-45be-a72c-9e107b51413f",
//             "name": "Sita Devi",
//             "gender": "female",
//             "color": "hsl(207, 65%, 60%)",
//             "children": [
//                 {
//                     "id": "P_fe29540e-463e-4544-a02f-7799b0f619e6",
//                     "name": "Arjun Kumar",
//                     "gender": "male",
//                     "spouses": [
//                         {
//                             "id": "P_d5edb0e1-980c-4186-8a75-7bbfabdedac0",
//                             "name": "Priya Sharma",
//                             "gender": "female",
//                             "color": "hsl(296, 65%, 60%)",
//                             "children": [],
//                             "hasHiddenRelatives": true
//                         }
//                     ],
//                     "hasHiddenRelatives": false
//                 },
//                 {
//                     "id": "P_79aaeb43-7ac9-4ff6-b416-2ff25ebae5a7",
//                     "name": "Anjali Kumar",
//                     "gender": "female",
//                     "hasHiddenRelatives": false
//                 }
//             ],
//             "hasHiddenRelatives": false
//         },
//         {
//             "id": "P_29340c9d-543e-4a78-a018-f67dfbf7a757",
//             "name": "Meera Sharma",
//             "gender": "female",
//             "color": "hsl(72, 65%, 60%)",
//             "children": [
//                 {
//                     "id": "P_f1c8233c-8c00-4e69-9ec3-57e38d3ee4dd",
//                     "name": "Rahul Kumar",
//                     "gender": "male",
//                     "hasHiddenRelatives": false
//                 }
//             ],
//             "hasHiddenRelatives": true
//         }
//     ],
//     "siblings": [
//         {
//             "id": "P_bf587953-3e71-4f00-91dd-862e636a4a69",
//             "name": "S1",
//             "gender": "male",
//             "spouses": [
//                 {
//                     "id": "P_580f2386-ad69-4fd8-8149-4f02ac861088",
//                     "name": "SW1",
//                     "gender": "female",
//                     "color": "hsl(81, 65%, 60%)",
//                     "children": [],
//                     "hasHiddenRelatives": true
//                 }
//             ],
//             "hasHiddenRelatives": false
//         }
//     ],
//     "hasHiddenRelatives": false
// }


const getAncTreeOffsets = (node, isFatherSide = null, otherParentId = null) => {
    if (!node) return { left: CONFIG.cardWidth / 2, right: CONFIG.cardWidth / 2 };

    const descExt = getTreeExtents(node);
    let left = descExt.left;
    let right = descExt.right;

    if (node.parents) {
        const father = node.parents.father;
        const mother = node.parents.mother;

        const fOffs = getAncTreeOffsets(father, true, mother?.id);
        const mOffs = getAncTreeOffsets(mother, false, father?.id);

        const fExt = getTreeExtents(father);
        const mExt = getTreeExtents(mother);

        // Sum up sibling widths for estPD
        let fSibsW = 0;
        if (father && father.siblings) {
            father.siblings.forEach((sib, i) => { fSibsW += getTreeWidth(sib) + (i > 0 ? CONFIG.minSibSpacing : 0); });
        }
        let mSibsW = 0;
        if (mother && mother.siblings) {
            mother.siblings.forEach((sib, i) => { mSibsW += getTreeWidth(sib) + (i > 0 ? CONFIG.minSibSpacing : 0); });
        }

        const estPD = Math.max(
            CONFIG.cardWidth + CONFIG.groupSpacing,
            (fExt.right + mExt.left > 400 ? 400 : fExt.right + mExt.left) + (CONFIG.groupSpacing / 2),
            Math.min(600, (fExt.left + fExt.right + mExt.left + mExt.right + fSibsW + mSibsW) / 2 + CONFIG.minSibSpacing)
        );

        left = Math.max(left, estPD / 2 + fOffs.left);
        right = Math.max(right, estPD / 2 + mOffs.right);
    }

    // Account for node's own siblings which are placed by procAncestors
    if (node?.siblings) {
        let sibsW = 0;
        node.siblings.forEach(s => {
            if (!s) return;
            const sExt = getTreeExtents(s);
            sibsW += (sExt.left + sExt.right) + CONFIG.minSibSpacing;
        });
        if (isFatherSide === true) left += sibsW;
        else if (isFatherSide === false) right += sibsW;
    }

    // Account for extra spouses which are placed one-sidedly in procAncestors
    if (node.spouses) {
        node.spouses.filter(s => s && s.id !== otherParentId).forEach(s => {
            const sExt = getTreeExtents(s);
            const ccW = getChildrenWidth(s);
            const spouseW = Math.max(sExt.left + sExt.right, ccW) + CONFIG.groupSpacing;
            if (isFatherSide === true) left += spouseW;
            else if (isFatherSide === false) right += spouseW;
        });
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

const FamilyNode = ({ x, y, name, gender, isAncestor, isRoot, onEdit, onAddParent, onAddSpouse, onAddChild, onDelete, onHiddenRelativesClick, isHighlighted, placeholderLabel, permissions, ...props }) => {
    const [zIndex, setZIndex] = useState(10);
    const displayName = name || props.given_name || props.givenName;
    const isUnknown = !displayName;

    const userRole = localStorage?.getItem('familya_role');
    const isUser = userRole === 'user';

    const cardContent = (
        <div
            onDoubleClick={() => isUser && !isUnknown && onEdit && onEdit({ name, gender, isAncestor, isRoot, ...props })}
            style={{
                width: CONFIG.cardWidth,
                height: CONFIG.cardHeight,
                background: isRoot ? CONFIG.colors.rootBg : '#ffffff',
                boxShadow: isHighlighted
                    ? '0 0 0 4px #fbbf24, 0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                    : '0 4px 12px rgba(0, 0, 0, 0.08)',
                border: `1px solid ${isHighlighted ? '#fbbf24' : (isRoot ? CONFIG.colors.rootBorder : '#e2e8f0')}`,
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-start',
                padding: '8px',
                transition: 'all 0.3s ease',
                cursor: isUser && !isUnknown ? 'pointer' : 'default',
                position: 'relative'
            }}>
            {/* Image Container */}
            <div style={{
                width: '100%',
                height: '110px',
                borderRadius: '6px',
                overflow: 'hidden',
                backgroundColor: '#f8fafc',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '8px',
                border: '1px solid #f1f5f9'
            }}>
                {isUnknown ? (
                    <span className="text-gray-300 text-3xl font-light">?</span>
                ) : (
                    <img
                        src={props.profileThumbnailUrl || (gender === 'male' ? maleimg : femaleimg)}
                        alt=""
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                )}
            </div>

            {/* Name */}
            <div style={{
                textAlign: 'center',
                width: '100%',
                fontWeight: '600',
                fontSize: '18px',
                color: '#0f172a',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                lineHeight: '1.2'
            }}>
                {isUnknown ? (placeholderLabel || 'Unknown') : displayName}
            </div>

            {/* Lifespan */}
            <div style={{
                fontSize: '11px',
                color: '#64748b',
                marginTop: '4px',
                display: 'flex',
                gap: '4px',
                justifyContent: 'center',
                fontWeight: '400'
            }}>
                <span>{props.birthYear || null}</span>
                <span>-</span>
                <span>{props.isAlive ? 'Present' : (props.deathYear || null)}</span>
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
                transform: isHighlighted ? 'scale(1.05)' : 'scale(1)',
                transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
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

            {/* Hidden Relatives Indicator (Refined Design) */}
            {props.hasHiddenRelatives && (
                <div
                    onClick={(e) => {
                        e.stopPropagation();
                        if (onHiddenRelativesClick) onHiddenRelativesClick(props.id);
                    }}
                    style={{
                        position: 'absolute',
                        left: CONFIG.cardWidth,
                        top: CONFIG.cardHeight - 60,
                        display: 'flex',
                        alignItems: 'center',
                        pointerEvents: 'auto',
                        cursor: 'pointer',
                        zIndex: 20,
                        transition: 'transform 0.2s ease'
                    }}
                    title="View hidden relatives"
                    onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.1)')}
                    onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                >
                    {/* Horizontal Dashed Connector */}
                    <div style={{
                        width: '15px',
                        height: '0',
                        borderTop: '2px dashed rgba(71, 85, 105, 0.4)', // Darker slate
                        marginLeft: '-2px'
                    }} />

                    {/* Vertical Pair Structure */}
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        position: 'relative'
                    }}>
                        {/* Top Male Icon */}
                        <div style={{
                            width: '26px',
                            height: '26px',
                            borderRadius: '50%',
                            border: '1.5px dashed rgba(71, 85, 105, 0.6)',
                            background: 'rgba(71, 85, 105, 0.05)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '4px'
                        }}>
                            <RxPerson style={{ width: '100%', height: '100%', color: 'rgba(71, 85, 105, 0.8)' }} />
                        </div>

                        {/* Vertical Connecting Line with Dot */}
                        <div style={{
                            width: '2px',
                            height: '14px',
                            background: 'rgba(71, 85, 105, 0.3)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <div style={{
                                width: '6px',
                                height: '6px',
                                background: '#84cc16', // Vibrant Lime Green
                                borderRadius: '50%',
                                border: '1px solid rgba(71, 85, 105, 0.4)',
                                boxShadow: '0 0 4px rgba(132, 204, 22, 0.5)'
                            }} />
                        </div>

                        {/* Bottom Female Icon */}
                        <div style={{
                            width: '26px',
                            height: '26px',
                            borderRadius: '50%',
                            border: '1.5px dashed rgba(71, 85, 105, 0.6)',
                            background: 'rgba(71, 85, 105, 0.05)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '4px'
                        }}>
                            <RxPerson style={{ width: '100%', height: '100%', color: 'rgba(71, 85, 105, 0.8)' }} />
                        </div>
                    </div>
                </div>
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

    const {
        setNodes,
        highlightedNodeId,
        setHighlightedNodeId,
        resetTrigger,
        setTotalMembers,
        setGenerationCount,
        searchTerm,
        setSearchTerm,
        handleSearch,
        searchResults,
        currentIndex,
        goToNext,
        goToPrevious,
        resetSearch,
        generationCount,
        totalMembers
    } = useSearch();
    const { isToggled } = useToggle();
    const theme = usePortalTheme();
    const { toast } = useToast();

    // Dialog State
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isParentSelectionOpen, setIsParentSelectionOpen] = useState(false);
    const [parentSelectionNode, setParentSelectionNode] = useState<any>(null);
    const [isMarriageSelectionOpen, setIsMarriageSelectionOpen] = useState(false);
    const [marriageSelectionNode, setMarriageSelectionNode] = useState<any>(null);
    const [selectedSpouseInDialog, setSelectedSpouseInDialog] = useState<string>("");
    const [dialogType, setDialogType] = useState<'parent' | 'spouse' | 'child' | 'root' | null>(null);
    const [selectedNode, setSelectedNode] = useState<any>(null);
    const [formData, setFormData] = useState<any>({});
    const [isStatsHovered, setIsStatsHovered] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [spouseData, setSpouseData] = useState<any[]>([]);
    const [childrenData, setChildrenData] = useState<any[]>([]);
    const [fixedGender, setFixedGender] = useState<'male' | 'female' | null>(null);

    // Delete Confirmation State
    const [nodeToDelete, setNodeToDelete] = useState<any>(null);
    const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const isStandaloneRoute = location.pathname === '/family-tree';

    const [isFullscreen, setIsFullscreen] = useState(false);

    // Spouse Selection State
    const [isSpouseModeSelectionOpen, setIsSpouseModeSelectionOpen] = useState(false);
    const [isExistingPersonSelectionOpen, setIsExistingPersonSelectionOpen] = useState(false);
    const [existingPersons, setExistingPersons] = useState<any[]>([]);
    const [personSearch, setPersonSearch] = useState("");
    const [personPage, setPersonPage] = useState(1);
    const [hasMorePersons, setHasMorePersons] = useState(true);
    const [isFetchingPersons, setIsFetchingPersons] = useState(false);
    const [selectedExistingPerson, setSelectedExistingPerson] = useState<any>(null);
    const [isExistingSpouseDetailsDialogOpen, setIsExistingSpouseDetailsDialogOpen] = useState(false);
    const [countryIso, setCountryIso] = useState("");
    const [stateIso, setStateIso] = useState("");
    const [existingSpouseDetails, setExistingSpouseDetails] = useState({
        partnerStartDate: "",
        marriage_place_city: "",
        marriage_place_state: "",
        marriage_place_country: ""
    });

    // API Data
    const [familyData, setFamilyData] = useState<any>(null);
    const [familyKey, setFamilyKey] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [importing, setImporting] = useState(false);
    const [currentRootId, setCurrentRootId] = useState<string | null>(null);

    const fetchFamilyData = async (rootPersonId?: string | null) => {
        setLoading(true);
        try {
            let endpoint = FAMILY_TREE_ENDPOINT.TREE_DATAS;
            const userRole = localStorage?.getItem('familya_role');

            if (userRole !== 'user' && selectedRecord?.familyKey) {
                endpoint = `${FAMILY_TREE_ENDPOINT.TREE_DATA}${selectedRecord.familyKey}`;
            }

            // Logic for Root ID Persistence
            let idToFetch = currentRootId;

            if (rootPersonId === null) {
                // Explicit reset requested
                idToFetch = null;
                setCurrentRootId(null);
            } else if (rootPersonId !== undefined) {
                // New specific root requested
                idToFetch = rootPersonId;
                setCurrentRootId(rootPersonId);
            }
            // If undefined, use existing idToFetch (currentRootId)

            if (idToFetch) {
                const separator = endpoint.includes('?') ? '&' : '?';
                endpoint += `${separator}rootPersonId=${idToFetch}`;
            }

            const response: any = await apiGet(endpoint);
            // const response = initialFamilyData;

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
                // Empty state handled by UI
            }
        } catch (error) {
            console.error("Failed to fetch tree data", error);
            // Error state handled by UI
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFamilyData(null);
    }, [selectedRecord, isToggled]);

    const fetchRelativeContext = async (node: any, relation: string) => {
        try {
            const response: any = await apiGet(`${FAMILY_TREE_ENDPOINT.RELATIVE_CONTEXT}/${cleanIdForBackend(node.id)}?relation=${relation}`);
            if (relation === 'spouse') {
                setChildrenData(response?.attachableChildren || []);
            } else if (relation === 'child') {
                setSpouseData(response?.spouses || []);
            }
            return response;
        } catch (error) {
            console.error("Failed to fetch relative context:", error);
            return null;
        }
    };

    const handleAddParent = (node) => {
        const hasFather = node.parents?.father && !node.parents.father.isUnknown;
        const hasMother = node.parents?.mother && !node.parents.mother.isUnknown;

        if (hasFather && !hasMother) {
            startAddParent('mother', node);
        } else if (!hasFather && hasMother) {
            startAddParent('father', node);
        } else {
            setParentSelectionNode(node);
            setIsParentSelectionOpen(true);
        }
    };

    const startAddParent = (type: 'father' | 'mother', node: any) => {
        setSelectedNode(node);
        setDialogType('parent');

        const gender = type === 'father' ? 'male' : 'female';
        setFixedGender(gender);
        setFormData({ gender });
        setIsEditMode(false);
        setIsParentSelectionOpen(false);
        setIsDialogOpen(true);
        fetchRelativeContext(node, 'parent');
    };

    const handleParentTypeSelection = (type: 'father' | 'mother') => {
        if (parentSelectionNode) {
            startAddParent(type, parentSelectionNode);
        }
    };

    const handleAddSpouse = async (node) => {
        setSelectedNode(node);
        setIsSpouseModeSelectionOpen(true);
    };

    const handleSpouseModeSelect = async (mode: 'new' | 'existing') => {
        setIsSpouseModeSelectionOpen(false);
        if (mode === 'new') {
            setDialogType('spouse');
            setFormData({});
            setFixedGender(null);
            setChildrenData([]);
            setIsEditMode(false);
            await fetchRelativeContext(selectedNode, 'spouse');
            setIsDialogOpen(true);
        } else {
            setExistingPersons([]);
            setPersonPage(1);
            setPersonSearch("");
            setHasMorePersons(true);
            setIsExistingPersonSelectionOpen(true);
            fetchPersons(1, "", true);
        }
    };

    useEffect(() => {
        if (!isExistingPersonSelectionOpen || personSearch === "") {
            if (isExistingPersonSelectionOpen && personSearch === "") {
                fetchPersons(1, "", true);
            }
            return;
        }
        const timer = setTimeout(() => {
            fetchPersons(1, personSearch, true);
        }, 500);
        return () => clearTimeout(timer);
    }, [personSearch, isExistingPersonSelectionOpen]);

    const fetchPersons = async (page: number, search: string, isNewSearch: boolean = false) => {
        if (isFetchingPersons || (!hasMorePersons && !isNewSearch)) return;
        setIsFetchingPersons(true);
        try {
            const response: any = await apiGet(`${FAMILY_TREE_ENDPOINT.LIST_PERSONS}?page=${page}&limit=10&search=${search}`);
            if (response.success) {
                // Handle different API structures safely
                const data = response.data;
                const newPersons = Array.isArray(data) ? data : (data?.data || data?.results || []);
                const pagination = response.pagination || data?.pagination;

                setExistingPersons(prev => isNewSearch ? newPersons : [...prev, ...newPersons]);

                if (pagination) {
                    setHasMorePersons(pagination.page < pagination.totalPages);
                } else {
                    setHasMorePersons(newPersons.length === 10);
                }

                setPersonPage(page);
            }
        } catch (error) {
            console.error("Failed to fetch persons:", error);
            if (isNewSearch) setExistingPersons([]);
        } finally {
            setIsFetchingPersons(false);
        }
    };

    const handleExistingSpouseConfirm = () => {
        if (!selectedExistingPerson || !selectedNode) return;
        setIsExistingPersonSelectionOpen(false);
        setIsExistingSpouseDetailsDialogOpen(true);
    };

    const handleCountryChange = (isoCode: string) => {
        const country = Country.getAllCountries().find(c => c.isoCode === isoCode);
        setCountryIso(isoCode);
        setExistingSpouseDetails(prev => ({ ...prev, marriage_place_country: country?.name || "", marriage_place_state: "" }));
        setStateIso("");
    };

    const handleStateChange = (isoCode: string) => {
        const states = State.getStatesOfCountry(countryIso);
        const state = states.find(s => s.isoCode === isoCode);
        setStateIso(isoCode);
        setExistingSpouseDetails(prev => ({ ...prev, marriage_place_state: state?.name || "" }));
    };

    const handleExistingSpouseDetailsSubmit = async () => {
        if (!selectedExistingPerson || !selectedNode) return;

        try {
            const payload = {
                basePersonKey: cleanIdForBackend(selectedNode.id),
                personB: cleanIdForBackend(selectedExistingPerson.personKey || selectedExistingPerson.id),
                action: "add",
                ...existingSpouseDetails
            };

            const response: any = await apiPatch(FAMILY_TREE_ENDPOINT.RELATION_SPOUSE, payload);
            if (response.success) {
                toast({ title: "Success", description: "Spouse relationship created successfully", variant: "success" });
                setIsExistingSpouseDetailsDialogOpen(false);
                setSelectedExistingPerson(null);
                setExistingSpouseDetails({
                    partnerStartDate: "",
                    marriage_place_city: "",
                    marriage_place_state: "",
                    marriage_place_country: ""
                });
                setCountryIso("");
                setStateIso("");
                fetchFamilyData();
            } else {
                toast({
                    title: "Error",
                    description: response.error || response.message || "Failed to create relationship",
                    variant: "destructive"
                });
            }
        } catch (error) {
            console.error("Failed to link existing spouse:", error);
            toast({ title: "Error", description: "An unexpected error occurred", variant: "destructive" });
        }
    };

    const handleAddChild = async (node) => {
        setSelectedNode(node);
        setDialogType('child');
        setFormData({});
        setFixedGender(null);
        setSpouseData([]);
        setIsEditMode(false);
        const context = await fetchRelativeContext(node, 'child');

        // Check for valid spouses to determine if marriage selection is needed
        const validSpouses = (context?.spouses || []).filter(s => s.personKey || s.id);

        if (validSpouses.length >= 1) {
            setMarriageSelectionNode(node);
            setSelectedSpouseInDialog(""); // Reset selected spouse
            setIsMarriageSelectionOpen(true);
        } else {
            setIsDialogOpen(true);
        }
    };

    const handleMarriageSelection = (spouseKey: string) => {
        setFormData(prev => ({ ...prev, withSpouseKey: spouseKey === "UNKNOWN" ? "" : spouseKey }));
        setIsMarriageSelectionOpen(false);
        setIsDialogOpen(true);
    };

    const handleDelete = (node) => {
        setNodeToDelete(node);
        setIsDeleteAlertOpen(true);
    };

    const confirmDelete = async () => {
        if (!nodeToDelete) return;
        try {
            const response = await apiDelete(`${FAMILY_TREE_ENDPOINT.FAMILY_RELATIVE_DELETE}/${cleanIdForBackend(nodeToDelete.id)}`);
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
            const response = await apiGet(`${FAMILY_TREE_ENDPOINT.GET_BY_ID}/${cleanIdForBackend(node.id)}`);
            if (response.success && (response as any).person) {
                setFormData((response as any).person);
                setSpouseData((response as any).spouses || []);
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

    const handleDialogSubmit = async (data, shouldClose = true) => {
        try {
            if (isEditMode) {
                const personFields = [
                    'given_name', 'gender', 'unique_id', 'gotra', 'caste',
                    'is_alive', 'birth_year', 'birth_month', 'birth_day',
                    'death_year', 'death_month', 'death_day', 'village_city',
                    'district', 'state', 'country', 'pin_code', 'occupation',
                    'phone', 'email', 'connected_to_family_rituals', 'imageOwnerId'
                ];
                const spouseRelationFields = [
                    'partnerStartDate', 'partnerEndDate',
                    'marriage_place_city', 'marriage_place_state', 'marriage_place_country',
                    'divorce_place_city', 'divorce_place_state', 'divorce_place_country'
                ];

                const person: any = {};
                personFields.forEach(f => {
                    if (data[f] !== undefined) person[f] = data[f];
                });

                const updatedSpouses = (spouseData || []).map(s => {
                    const spouseObj: any = {
                        spouseKey: cleanIdForBackend(s.personKey),
                        partnerType: s.partnerType || 'spouse',
                        partnerStartDate: s.partnerStartDate || null,
                        partnerEndDate: s.partnerEndDate || null,
                        marriage_place_city: s.marriage_place_city || null,
                        marriage_place_state: s.marriage_place_state || null,
                        marriage_place_country: s.marriage_place_country || null,
                        divorce_place_city: s.divorce_place_city || null,
                        divorce_place_state: s.divorce_place_state || null,
                        divorce_place_country: s.divorce_place_country || null
                    };

                    if (data.spouseKey === s.personKey) {
                        spouseRelationFields.forEach(f => {
                            if (data[f] !== undefined) spouseObj[f] = data[f];
                        });
                    }
                    return spouseObj;
                });

                const payload = {
                    familyKey: familyKey || '',
                    person,
                    spouses: updatedSpouses
                };

                const response: any = await apiPatch(`${FAMILY_TREE_ENDPOINT.FAMILY_RELATIVE_UPDATE}/${cleanIdForBackend(selectedNode.id)}`, payload);
                if (response.success) {
                    if (shouldClose) {
                        toast({ title: "Success", description: "Family member updated successfully", variant: "success" });
                        setIsDialogOpen(false);
                    }
                    fetchFamilyData();
                    return response;
                } else {
                    toast({
                        title: "Error",
                        description: response.error || response.message || "Update failed",
                        variant: "destructive"
                    });
                    return response;
                }
            }

            if (dialogType === 'root') {
                const response: any = await apiPost(FAMILY_TREE_ENDPOINT.FAMILY_CREATE, data);
                if (response.success) {
                    fetchFamilyData();
                    if (shouldClose) {
                        toast({ title: "Success", description: "Root person created successfully", variant: "success" });
                        setIsDialogOpen(false);
                    }
                    return response;
                } else {
                    toast({
                        title: "Error",
                        description: response.error || response.message || "Failed to create root person",
                        variant: "destructive"
                    });
                    return response;
                }
            }

            const payload: any = {
                familyKey: familyKey || 'FAM_d90eb249-eada-47ea-90d3-7e98888233eb',
                basePersonKey: cleanIdForBackend(selectedNode?.id),
                relation: dialogType,
                person: { ...data }
            };

            // Remove imageOwnerId from root if it was somehow moved? No, it should stay in person.
            // But for spouse relation, we need to be careful if we delete keys from payload.person.

            if (dialogType === 'spouse') {
                if (data.attachChildrenKeys && data.attachChildrenKeys.length > 0) {
                    payload.attachChildrenKeys = data.attachChildrenKeys.map(k => cleanIdForBackend(k));
                }
                const relationKeys = [
                    'partnerStartDate', 'partnerEndDate',
                    'marriage_place_city', 'marriage_place_state', 'marriage_place_country',
                    'divorce_place_city', 'divorce_place_state', 'divorce_place_country'
                ];
                relationKeys.forEach(key => {
                    if (data[key]) {
                        payload[key] = data[key];
                        delete payload.person[key];
                    }
                });
                delete payload.person.attachChildrenKeys;
            } else if (dialogType === 'child') {
                if (data.withSpouseKey) {
                    payload.withSpouseKey = cleanIdForBackend(data.withSpouseKey);
                }
                delete payload.person.withSpouseKey;
            } else if (dialogType === 'parent') {
                payload.person.parentType = 'genetic';
            }

            const response: any = await apiPost(FAMILY_TREE_ENDPOINT.FAMILY_RELATIVE_CREATE, payload);
            if (response.success) {
                if (shouldClose) {
                    toast({ title: "Success", description: `${dialogType} added successfully`, variant: "success" });
                    setIsDialogOpen(false);
                }
                fetchFamilyData();
                return response;
            } else {
                toast({
                    title: "Error",
                    description: response.error || response.message || "Operation failed",
                    variant: "destructive"
                });
                return response;
            }
        } catch (error) {
            console.error("Operation failed", error);
            toast({ title: "Error", description: "An unexpected error occurred", variant: "destructive" });
            return { success: false };
        }
    };

    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setImporting(true);
        try {
            const formData = new FormData();
            formData.append('gedcomx_file', file);
            const response: any = await apiPost(FAMILY_TREE_ENDPOINT.GEDCOM_IMPORT, formData);

            if (response.success) {
                toast({ title: "Success", description: "GEDCOM imported successfully", variant: "success" });
                fetchFamilyData();
            } else {
                const errorMsg = typeof response.error === 'string' ? response.error : (response.message || response.error || "Failed to import GEDCOM file");
                toast({
                    title: "Error",
                    description: errorMsg,
                    variant: "destructive"
                });
            }
        } catch (error) {
            console.error("Import failed", error);
            toast({ title: "Error", description: "An unexpected error occurred", variant: "destructive" });
        } finally {
            setImporting(false);
        }
    };

    const handleExport = async () => {
        try {
            // toast({ title: "Exporting...", description: "Preparing your export file", variant: "default" });
            await apiDownload(FAMILY_TREE_ENDPOINT.GEDCOM_EXPORT, 'family_tree.json', { "Content-Type": "application/json" });
            toast({ title: "Success", description: "Export completed", variant: "success" });
        } catch (error) {
            console.error("Export failed", error);
            toast({ title: "Error", description: "Failed to export tree", variant: "destructive" });
        }
    };

    const layout = useMemo(() => {
        const dataToUse = familyData;
        if (!dataToUse || (Object.keys(dataToUse).length === 0)) return { nodes: [], edges: [], minX: 0, minY: 0, width: 0, height: 0, unionBars: {} };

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
        const unions: any[] = [];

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
        const siblingGap = CONFIG.minSibSpacing;

        // Correct iterative sib layout logic:
        // Position of sibs relative to start of group.
        // We'll calculate their relative positions first.
        const sibRelPositions = [];
        let curX = 0; // This will track the right boundary of the placed siblings

        allSiblings.forEach((sib, i) => {
            let ext = getTreeExtents(sib);

            if (i === 0) {
                curX = ext.left;
                sibRelPositions.push({ id: sib.id, x: curX, ext });
                curX += ext.right;
            } else {
                const prev = sibRelPositions[i - 1];
                const x = prev.x + prev.ext.right + ext.left + siblingGap;
                sibRelPositions.push({ id: sib.id, x, ext });
                curX = x + ext.right;
            }
        });

        const totalSibsW = curX;
        const maxAncDepth = getAncestorDepth(dataToUse);
        const dynamicCenterX = Math.max(2000, totalSibsW / 2 + 1000);
        const dynamicCenterY = Math.max(600, (maxAncDepth * CONFIG.genSpacing) + 200);

        const centerX = dynamicCenterX;
        const centerY = dynamicCenterY;

        const groupStartX = centerX - totalSibsW / 2;
        const sibNodesCreatedMap = new Map();

        allSiblings.forEach((sibData, i) => {
            const relPos = sibRelPositions[i];
            const sibX = groupStartX + relPos.x - CONFIG.cardWidth / 2;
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
        });

        const groupVirtualChild = { x: centerX, y: centerY };

        const procAncestors = (childNode, data, depth = 0) => {
            if (!data || !data.parents) return;
            const { father, mother } = data.parents;
            if (!father || !mother) return;

            const fSpouses = father.spouses || [];
            const mSpouses = mother.spouses || [];

            const fOffs = getAncTreeOffsets(father, true, mother?.id);
            const mOffs = getAncTreeOffsets(mother, false, father?.id);
            const fExt = getTreeExtents(father);
            const mExt = getTreeExtents(mother);

            const cExt = getTreeExtents(data);
            const focalSibs = data?.siblings || [];
            const primaryChildrenIds = [data?.id, ...focalSibs.map(s => s?.id)].filter(Boolean);

            const primaryGroup = [data, ...focalSibs];
            let totalPrimaryW = 0;
            primaryGroup.forEach((s, i) => {
                const sExt = getTreeExtents(s);
                totalPrimaryW += (sExt.left + sExt.right) + (i > 0 ? CONFIG.minSibSpacing : 0);
            });

            // Fixed compact parent distance — parents stay close, children spread below
            const parentDist = CONFIG.cardWidth + CONFIG.groupSpacing;

            const py = childNode.y - CONFIG.genSpacing;
            const fx = childNode.x - parentDist / 2 - CONFIG.cardWidth / 2;
            const mx = childNode.x + parentDist / 2 - CONFIG.cardWidth / 2;

            const fNode = { id: father.id, name: father.name, gender: father.gender, x: fx, y: py, isAncestor: true, width: CONFIG.cardWidth, height: CONFIG.cardHeight, ...father };
            const mNode = { id: mother.id, name: mother.name, gender: mother.gender, x: mx, y: py, isAncestor: true, width: CONFIG.cardWidth, height: CONFIG.cardHeight, ...mother };

            addNode(fNode);
            addNode(mNode);
            addRelationship(father.id, data.id);
            addRelationship(mother.id, data.id);
            addRelationship(father.id, mother.id);

            // 1. Focal siblings to the right of the childNode block
            if (!data.isRoot) {
                let lastX = childNode.x; // childNode.x is CENTER
                let lastExtR = cExt.right;
                focalSibs.forEach(sib => {
                    const sExt = getTreeExtents(sib);
                    const sxCenter = lastX + lastExtR + sExt.left + CONFIG.minSibSpacing;
                    const sx = sxCenter - CONFIG.cardWidth / 2;
                    const sibNode = { id: sib.id, name: sib.name, gender: sib.gender, x: sx, y: childNode.y, width: CONFIG.cardWidth, height: CONFIG.cardHeight, parents: { father, mother }, ...sib };
                    addNode(sibNode);
                    addRelationship(father.id, sib.id);
                    procDescendants(sibNode, sib, CONFIG.colors.line);
                    lastX = sxCenter;
                    lastExtR = sExt.right;
                });
            }

            // 2. Father's siblings to the left of father
            let lastFX = fx + CONFIG.cardWidth / 2; // START FROM CENTER
            let lastFExtL = fExt.left;
            [...father.siblings || []].reverse().forEach(sib => {
                const sExt = getTreeExtents(sib);
                const sxCenter = lastFX - lastFExtL - sExt.right - CONFIG.minSibSpacing;
                const sx = sxCenter - CONFIG.cardWidth / 2;
                const sibNode = { id: sib.id, name: sib.name, gender: sib.gender, x: sx, y: py, width: CONFIG.cardWidth, height: CONFIG.cardHeight, ...sib };
                addNode(sibNode);
                addRelationship(father.id, sib.id);
                procDescendants(sibNode, sib, CONFIG.colors.line);
                lastFX = sxCenter;
                lastFExtL = sExt.left;
            });

            // 3. Mother's siblings to the right of mother
            let lastMX = mx + CONFIG.cardWidth / 2; // START FROM CENTER
            let lastMExtR = mExt.right;
            (mother.siblings || []).forEach(sib => {
                const sExt = getTreeExtents(sib);
                const sxCenter = lastMX + lastMExtR + sExt.left + CONFIG.minSibSpacing;
                const sx = sxCenter - CONFIG.cardWidth / 2;
                const sibNode = { id: sib.id, name: sib.name, gender: sib.gender, x: sx, y: py, width: CONFIG.cardWidth, height: CONFIG.cardHeight, ...sib };
                addNode(sibNode);
                addRelationship(mother.id, sib.id);
                procDescendants(sibNode, sib, CONFIG.colors.line);
                lastMX = sxCenter;
                lastMExtR = sExt.right;
            });

            const showLabel = depth < 2;
            unions.push({
                id: `uni-${father.id}-${mother.id}`,
                p1Id: father.id,
                p2Id: mother.id,
                color: CONFIG.colors.line,
                childrenIds: primaryChildrenIds,
                label: showLabel ? (data.parents.parentUnionLabel || `${data.name}'s Parents`) : null,
                type: 'ancestor',
                targetY: childNode.y
            });

            // 4. Father's extra spouses (positioned to the left of his sibling block)
            let lastFSpouseX = lastFX; // ALREADY AT THE LEFTMOST POINT OF FATHER'S SIBS
            let lastFSpouseExtL = lastFExtL;
            let lastNodeForChain = fNode;
            fSpouses.filter(s => s && s.id !== mother.id).forEach((s) => {
                const sExt = getTreeExtents(s);
                const sxCenter = lastFSpouseX - lastFSpouseExtL - sExt.right - CONFIG.groupSpacing;
                const sx = sxCenter - CONFIG.cardWidth / 2;
                const sNode = { id: s.id, name: s.name, gender: s.gender, x: sx, y: py, width: CONFIG.cardWidth, height: CONFIG.cardHeight, ...s };
                addNode(sNode);
                procDescendants(sNode, s, s.color || CONFIG.colors.line);

                if (s.children) {
                    const ccW = getChildrenWidth(s);
                    const midLineX = (sNode.x + lastNodeForChain.x + CONFIG.cardWidth) / 2;
                    let childX = midLineX - ccW / 2;
                    s.children.forEach((c) => {
                        if (!c) return;
                        const cExt = getTreeExtents(c);
                        const cX = childX + cExt.left - CONFIG.cardWidth / 2;
                        const cNode = {
                            id: c.id,
                            name: c.name,
                            gender: c.gender,
                            x: cX,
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
                        const actualCNode = nodesMap.get(c.id) || cNode;
                        procDescendants(actualCNode, c, s.color || CONFIG.colors.line);
                        childX += (cExt.left + cExt.right) + CONFIG.minSibSpacing;
                    });
                }
                unions.push({
                    id: `uni-${father.id}-${s.id}`,
                    p1Id: s.id,
                    p2Id: father.id,
                    dropP2Id: lastNodeForChain.id,
                    color: s.color || CONFIG.colors.line,
                    childrenIds: (s.children || []).filter(Boolean).map(c => c.id),
                    label: s.childrenGroupLabel,
                    type: 'ancestor',
                    targetY: childNode.y
                });
                lastNodeForChain = sNode;
                lastFSpouseX = sxCenter;
                lastFSpouseExtL = sExt.left;
            });

            // 5. Mother's extra spouses (positioned to the right of her sibling block)
            let lastMSpouseX = lastMX;
            let lastMSpouseExtR = lastMExtR;
            let lastNodeForChainM = mNode;
            mSpouses.filter(s => s && s.id !== father.id).forEach((s) => {
                const sExt = getTreeExtents(s);
                const sxCenter = lastMSpouseX + lastMSpouseExtR + sExt.left + CONFIG.groupSpacing;
                const sx = sxCenter - CONFIG.cardWidth / 2;
                const sNode = { id: s.id, name: s.name, gender: s.gender, x: sx, y: py, width: CONFIG.cardWidth, height: CONFIG.cardHeight, ...s };
                addNode(sNode);
                procDescendants(sNode, s, s.color || CONFIG.colors.line);

                if (s.children) {
                    const ccW = getChildrenWidth(s);
                    const midLineX = (sNode.x + lastNodeForChainM.x + CONFIG.cardWidth) / 2;
                    let childX = midLineX - ccW / 2;
                    s.children.forEach((c) => {
                        if (!c) return;
                        const cExt = getTreeExtents(c);
                        const cX = childX + cExt.left - CONFIG.cardWidth / 2;
                        const cNode = {
                            id: c.id,
                            name: c.name,
                            gender: c.gender,
                            x: cX,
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
                        const actualCNode = nodesMap.get(c.id) || cNode;
                        procDescendants(actualCNode, c, s.color || CONFIG.colors.line);
                        childX += (cExt.left + cExt.right) + CONFIG.minSibSpacing;
                    });
                }
                unions.push({
                    id: `uni-${mother.id}-${s.id}`,
                    p1Id: s.id,
                    p2Id: mother.id,
                    dropP2Id: lastNodeForChainM.id,
                    color: s.color || CONFIG.colors.line,
                    childrenIds: (s.children || []).filter(Boolean).map(c => c.id),
                    label: s.childrenGroupLabel,
                    type: 'ancestor',
                    targetY: childNode.y
                });
                lastNodeForChainM = sNode;
                lastMSpouseX = sxCenter;
                lastMSpouseExtR = sExt.right;
            });

            const baseParentY = py + CONFIG.cardHeight / 2;

            procAncestors({ ...fNode, x: fNode.x + CONFIG.cardWidth / 2 }, father, depth + 1);
            procAncestors({ ...mNode, x: mNode.x + CONFIG.cardWidth / 2 }, mother, depth + 1);
        };

        const procDescendants = (pNode, pData, levelColor) => {
            if (!pData || !pData.spouses || pData.spouses.length === 0) return;

            const spouses = pData.spouses;
            const mid = Math.floor(spouses.length / 2);
            const leftSpouses = spouses.slice(0, mid);
            const rightSpouses = spouses.slice(mid);

            // ── STEP 1: Place all spouse nodes (tight, extent-based stride) ─────────────
            const allSpouseData: any[] = [];

            let curLX = 0;
            let lastLeftNodeId = pNode.id;
            let prevExtLeft = CONFIG.cardWidth / 2;
            [...leftSpouses].reverse().forEach((s) => {
                const sExt = getTreeExtents(s);
                const stride = prevExtLeft + CONFIG.groupSpacing + sExt.right;
                const sx_rel = curLX - stride;
                const sx = pNode.x + sx_rel;

                // Center between previous node and this spouse
                const prevX = pNode.x + curLX;
                const midPointX = (prevX + sx) / 2;

                allSpouseData.push({ s, sx, midPointX, neighborId: lastLeftNodeId });
                lastLeftNodeId = s.id;
                curLX = sx_rel;
                prevExtLeft = sExt.left;
            });

            let curRX = 0;
            let lastRightNodeId = pNode.id;
            let prevExtRight = CONFIG.cardWidth / 2;
            rightSpouses.forEach((s) => {
                const sExt = getTreeExtents(s);
                const stride = prevExtRight + CONFIG.groupSpacing + sExt.left;
                const sx_rel = curRX + stride;
                const sx = pNode.x + sx_rel;

                // Center between previous node and this spouse
                const prevX = pNode.x + curRX;
                const midPointX = (prevX + sx) / 2;

                allSpouseData.push({ s, sx, midPointX, neighborId: lastRightNodeId });
                lastRightNodeId = s.id;
                curRX = sx_rel;
                prevExtRight = sExt.right;
            });

            // Register spouse nodes
            allSpouseData.forEach(({ s, sx }) => {
                if (!s) return;
                const sNode = { id: s.id, name: s.name, gender: s.gender, x: sx, y: pNode.y, width: CONFIG.cardWidth, height: CONFIG.cardHeight, ...s };
                addNode(sNode);
                addRelationship(pNode.id, s.id);
            });

            // ── STEP 3: Place children and draw connections ───────────────────────────────
            // The base union Y is always exactly at the node vertical midpoint
            const baseUnionY = pNode.y + CONFIG.cardHeight / 2;

            // ── Pass 1: Compute ideal start positions & widths for each spouse group ──
            const childGroupPlans: {
                s: any; sx: number; midPointX: number; neighborId: string;
                ccW: number; idealStartX: number; actualStartX: number;
            }[] = [];

            allSpouseData.forEach(({ s, sx, midPointX, neighborId }) => {
                if (!s || !s.children || s.children.length === 0) {
                    childGroupPlans.push({ s, sx, midPointX, neighborId, ccW: 0, idealStartX: 0, actualStartX: 0 });
                    return;
                }
                const ccW = getChildrenWidth(s);
                const idealStartX = midPointX - ccW / 2;
                childGroupPlans.push({ s, sx, midPointX, neighborId, ccW, idealStartX, actualStartX: idealStartX });
            });

            // ── Pass 2: Left-to-right sweep to prevent group overlap ──
            let prevGroupRightEdge = -Infinity;
            childGroupPlans.forEach(plan => {
                if (plan.ccW === 0) return; // skip childless spouses
                if (plan.actualStartX < prevGroupRightEdge + CONFIG.minSibSpacing) {
                    plan.actualStartX = prevGroupRightEdge + CONFIG.minSibSpacing;
                }
                prevGroupRightEdge = plan.actualStartX + plan.ccW;
            });

            // ── Pass 3: Place children nodes and draw connections ──
            childGroupPlans.forEach((plan, idx) => {
                const { s, sx, midPointX, neighborId, ccW, actualStartX } = plan;
                if (!s) return;

                if (s.children && s.children.length > 0) {
                    let localChildX = actualStartX;
                    const childrenIds: string[] = [];

                    (s.children || []).forEach((c, ci) => {
                        if (!c) return;
                        const cExt = getTreeExtents(c);
                        const cX = localChildX + cExt.left - CONFIG.cardWidth / 2;

                        // Create a unique ID for the rendered node so multi-parent children are duplicated visually
                        // instead of drawing massive horizontal overlapping lines across the entire tree.
                        const uniqueId = `dup_${pNode.id}_${s.id}_${c.id}`;

                        const cNode = {
                            id: uniqueId,
                            originalId: c.id,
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
                        const actualCNode = nodesMap.get(uniqueId) || cNode;
                        addRelationship(pNode.id, uniqueId);
                        addRelationship(s.id, uniqueId);
                        childrenIds.push(actualCNode.id);

                        procDescendants(actualCNode, c, s.color || levelColor);
                        localChildX += (cExt.left + cExt.right) + CONFIG.minSibSpacing;
                    });

                    unions.push({
                        id: `uni-${pNode.id}-${s.id}`,
                        p1Id: pNode.id,
                        p2Id: s.id,
                        neighborId: neighborId,
                        childrenIds: childrenIds,
                        color: s.color || levelColor,
                        label: s.childrenGroupLabel,
                        type: 'descendant',
                        targetY: pNode.y + CONFIG.genSpacing
                    });
                } else {
                    // Empty union line
                    unions.push({
                        id: `uni-${pNode.id}-${s.id}`,
                        p1Id: pNode.id,
                        p2Id: s.id,
                        neighborId: neighborId,
                        childrenIds: [],
                        color: s.color || levelColor,
                        type: 'descendant'
                    });
                }
            });
        };

        // Center ancestors directly over the exact physical midpoint of the generated siblings
        const mainNodes = allSiblings.map(s => nodesMap.get(s.id)).filter(Boolean);
        let physicalCenterX = centerX;
        if (mainNodes.length > 0) {
            const firstX = mainNodes[0].x;
            const lastX = mainNodes[mainNodes.length - 1].x;
            physicalCenterX = (firstX + lastX) / 2 + CONFIG.cardWidth / 2;
        }

        procAncestors({ x: physicalCenterX, y: centerY }, dataToUse);

        allSiblings.forEach(sibData => {
            if (!sibData) return;
            const sibNode = nodesMap.get(sibData.id);
            if (sibNode) {
                procDescendants(sibNode, sibData, CONFIG.colors.line);
            }
        });

        // ── POST-LAYOUT COLLISION RESOLUTION ────────────────────────────────────
        // After all nodes are placed, push overlapping nodes on the same Y row
        // apart so nothing visually collides. We run multiple passes (like a
        // physics solver) until all separations have propagated outward.
        // IMPORTANT: Married couples move as a rigid unit to prevent unwanted
        // stretching of their horizontal connecting line.
        const MIN_NODE_GAP = CONFIG.minSibSpacing + 10; // horizontal gap between card edges
        const COLLISION_PASSES = 15;

        // Build a map of coupled pairs from unions (p1 ↔ p2)
        const couplePartner = new Map<string, string>();
        unions.forEach(u => {
            const p1 = nodesMap.get(u.p1Id);
            const p2 = nodesMap.get(u.p2Id);
            if (p1 && p2 && Math.abs(p1.y - p2.y) < 5) {
                // Only couple nodes on the same row
                couplePartner.set(u.p1Id, u.p2Id);
                couplePartner.set(u.p2Id, u.p1Id);
            }
        });

        // Helper: shift a node and its coupled partner by dx
        const shiftWithPartner = (node: any, dx: number, rowNodeSet: Set<string>) => {
            node.x += dx;
            const partnerId = couplePartner.get(node.id);
            if (partnerId) {
                const partner = nodesMap.get(partnerId);
                if (partner && rowNodeSet.has(partnerId)) {
                    partner.x += dx;
                }
            }
        };

        // Group nodesMap entries by their rounded Y position (same generation row)
        const rowMap = new Map<number, any[]>();
        nodesMap.forEach(node => {
            const rowY = Math.round(node.y); // use exact y as key
            if (!rowMap.has(rowY)) rowMap.set(rowY, []);
            rowMap.get(rowY)!.push(node);
        });

        // For each row, run multiple passes to separate colliding nodes
        rowMap.forEach(rowNodes => {
            if (rowNodes.length < 2) return;

            const rowNodeSet = new Set(rowNodes.map(n => n.id));

            for (let pass = 0; pass < COLLISION_PASSES; pass++) {
                // Sort left-to-right each pass (positions may have shifted)
                rowNodes.sort((a, b) => a.x - b.x);

                let moved = false;
                for (let i = 0; i < rowNodes.length - 1; i++) {
                    const left = rowNodes[i];
                    const right = rowNodes[i + 1];

                    // Skip collision between coupled partners — they stay at their set distance
                    if (couplePartner.get(left.id) === right.id) continue;

                    const leftEdge = left.x + CONFIG.cardWidth;
                    const rightEdge = right.x;
                    const overlap = leftEdge + MIN_NODE_GAP - rightEdge;
                    if (overlap > 0) {
                        // Push both sides apart, but move entire couples as units
                        const half = overlap / 2;
                        shiftWithPartner(left, -half, rowNodeSet);
                        shiftWithPartner(right, half, rowNodeSet);
                        moved = true;
                    }
                }
                if (!moved) break; // converged early
            }
        });

        // ── STEP 3: Drawing Pass (Using final node positions) ────────────────────
        const siblingBarLines: { xMin: number; xMax: number; y: number }[] = [];
        const SIB_Y_STEP = 40;

        const doesSibBarOverlap = (xMin: number, xMax: number, y: number): boolean => {
            for (const seg of siblingBarLines) {
                if (Math.abs(seg.y - y) < SIB_Y_STEP && seg.xMax > xMin && seg.xMin < xMax) return true;
            }
            return false;
        };

        const findNonOverlappingY = (xMin: number, xMax: number, preferredY: number): number => {
            if (!doesSibBarOverlap(xMin, xMax, preferredY)) return preferredY;
            for (let i = 1; i <= 30; i++) {
                const yUp = preferredY - i * SIB_Y_STEP;
                if (!doesSibBarOverlap(xMin, xMax, yUp)) return yUp;
                const yDown = preferredY + i * SIB_Y_STEP;
                if (!doesSibBarOverlap(xMin, xMax, yDown)) return yDown;
            }
            return preferredY - 31 * SIB_Y_STEP;
        };

        const registerHLine = (xMin: number, xMax: number, y: number) => {
            siblingBarLines.push({ xMin, xMax, y });
        };

        // Group unions by connected persons to handle staggered union lines for multiple spouses
        const getUnionGroup = (u: any, currentGroup: any[], visited: Set<string>) => {
            if (visited.has(u.id)) return;
            visited.add(u.id);
            currentGroup.push(u);
            unions.forEach(other => {
                if (!visited.has(other.id) &&
                    (other.p1Id === u.p1Id || other.p2Id === u.p1Id ||
                        other.p1Id === u.p2Id || other.p2Id === u.p2Id)) {
                    getUnionGroup(other, currentGroup, visited);
                }
            });
        };

        const unionGroups: any[][] = [];
        const visitedUnions = new Set<string>();
        unions.forEach(u => {
            if (!visitedUnions.has(u.id)) {
                const group: any[] = [];
                getUnionGroup(u, group, visitedUnions);

                // Sort group left-to-right to ensure predictable staggering
                group.sort((a, b) => {
                    const aX = Math.min(nodesMap.get(a.p1Id)?.x || 0, nodesMap.get(a.p2Id)?.x || 0);
                    const bX = Math.min(nodesMap.get(b.p1Id)?.x || 0, nodesMap.get(b.p2Id)?.x || 0);
                    return aX - bX;
                });

                unionGroups.push(group);
            }
        });

        unionGroups.forEach((rowUnions) => {
            rowUnions.forEach((u, idx) => {
                const p1 = nodesMap.get(u.p1Id);
                const p2 = nodesMap.get(u.p2Id);
                if (!p1 || !p2) return;

                const baseUnionY = p1.y + CONFIG.cardHeight / 2;
                let unionY = baseUnionY;
                if (rowUnions.length > 1) {
                    const step = 30;
                    const half = Math.floor(rowUnions.length / 2);
                    const relIdx = idx - half;
                    unionY = baseUnionY + relIdx * step;
                }

                const leftNode = p1.x < p2.x ? p1 : p2;
                const rightNode = p1.x < p2.x ? p2 : p1;
                const leftEdgeX = leftNode.x + CONFIG.cardWidth;
                const rightEdgeX = rightNode.x;

                // Parent horizontal line connects straight across at the staggered unionY
                addEdge({
                    id: `uni-h-${u.id}`,
                    d: `M ${leftEdgeX} ${unionY} H ${rightEdgeX}`,
                    color: u.color
                });

                // Midline for marker and drop
                let midLineX: number;
                if (u.type === 'ancestor') {
                    const dP2 = nodesMap.get(u.dropP2Id) || p2;
                    const dX1 = p1.x < dP2.x ? p1.x + CONFIG.cardWidth : p1.x;
                    const dX2 = p1.x < dP2.x ? dP2.x : dP2.x + CONFIG.cardWidth;
                    midLineX = (dX1 + dX2) / 2;
                } else {
                    const neighbor = nodesMap.get(u.neighborId);
                    if (neighbor && rowUnions.length > 1) { // Only use neighbor push logic for multiple spouses
                        const isSNodeOnLeft = p2.x < neighbor.x; // p2 is always the spouse sNode
                        const dX1 = isSNodeOnLeft ? p2.x + CONFIG.cardWidth : neighbor.x + (neighbor.id === p1.id && p2.x > p1.id ? CONFIG.cardWidth : 0);
                        const dX2 = isSNodeOnLeft ? neighbor.x : p2.x;

                        // More robust neighbor edge detection
                        const p2Left = p2.x;
                        const p2Right = p2.x + CONFIG.cardWidth;
                        const nLeft = neighbor.x;
                        const nRight = neighbor.x + CONFIG.cardWidth;

                        if (p2Right < nLeft) { // p2 is to the left of neighbor
                            midLineX = (p2Right + nLeft) / 2;
                        } else if (nRight < p2Left) { // p2 is to the right of neighbor
                            midLineX = (nRight + p2Left) / 2;
                        } else {
                            midLineX = (p1.x + p2.x + CONFIG.cardWidth) / 2;
                        }
                    } else {
                        // For a single typical union, perfectly center between the two parents
                        midLineX = (p1.x + p2.x + CONFIG.cardWidth) / 2;
                    }
                }

                addEdge({
                    id: `marker-${u.id}`,
                    d: `M ${midLineX - 6} ${unionY} a 6 6 0 1 0 12 0 a 6 6 0 1 0 -12 0`,
                    color: '#facc15',
                    fill: '#facc15'
                });

                if (u.childrenIds && u.childrenIds.length > 0) {
                    let minCX = Infinity, maxCX = -Infinity;
                    const cNodes = [];
                    u.childrenIds.forEach(cid => {
                        const cn = nodesMap.get(cid);
                        if (cn && Math.abs(cn.y - u.targetY) < 10) {
                            minCX = Math.min(minCX, cn.x);
                            maxCX = Math.max(maxCX, cn.x);
                            cNodes.push(cn);
                        }
                    });

                    if (cNodes.length > 0) {
                        const actualGroupMidX = (minCX + maxCX + CONFIG.cardWidth) / 2;
                        const barLeft = Math.min(minCX + CONFIG.cardWidth / 2, actualGroupMidX, midLineX);
                        const barRight = Math.max(maxCX + CONFIG.cardWidth / 2, actualGroupMidX, midLineX);
                        const fullXMin = Math.min(midLineX, barLeft);
                        const fullXMax = Math.max(midLineX, barRight);

                        const preferredSibY = u.targetY - 80;
                        const sibY = findNonOverlappingY(fullXMin, fullXMax, preferredSibY);
                        registerHLine(fullXMin, fullXMax, sibY);

                        const labelText = u.label || `Children of ${(p1.name || 'Unknown')} & ${(p2.name || 'Unknown')}`;
                        addEdge({
                            id: `label-${u.id}`,
                            text: labelText,
                            x: midLineX,
                            y: (unionY + sibY) / 2,
                            type: 'label',
                            color: u.color
                        });

                        addEdge({
                            id: `v-drop-${u.id}`,
                            d: `M ${midLineX} ${unionY} V ${sibY} H ${actualGroupMidX}`,
                            color: u.color
                        });

                        addEdge({
                            id: `h-sib-${u.id}`,
                            d: `M ${barLeft} ${sibY} H ${barRight}`,
                            color: u.color
                        });

                        cNodes.forEach(cn => {
                            addEdge({ id: `v-c-${u.id}-${cn.id}`, d: `M ${cn.x + CONFIG.cardWidth / 2} ${sibY} V ${cn.y}`, color: u.color });
                        });

                        u.unionY = unionY;
                        u.childrenIds.forEach(cid => { unionBars[cid] = unionY; });
                    }
                }
            });
        });

        // ── LABEL COLLISION RESOLUTION ──────────────────────────────────────────
        // Post-process labels to avoid overlapping nodes or each other.
        const nodes = Array.from(nodesMap.values());
        const edges = Array.from(edgesMap.values());
        const labels = edges.filter(e => e.type === 'label');

        for (let pass = 0; pass < 3; pass++) {
            let moved = false;
            // 1. Label-Label staggering
            labels.sort((a, b) => a.x - b.x);
            for (let i = 0; i < labels.length; i++) {
                for (let j = i + 1; j < labels.length; j++) {
                    const l1 = labels[i];
                    const l2 = labels[j];
                    const w1 = Math.max(120, (l1.text?.length || 0) * 10 + 24);
                    const w2 = Math.max(120, (l2.text?.length || 0) * 10 + 24);

                    const hOverlap = Math.abs(l1.x - l2.x) < (w1 + w2) / 2 + 10;
                    const vOverlap = Math.abs(l1.y - l2.y) < 30;

                    if (hOverlap && vOverlap) {
                        l2.y += 35; // Stagger down
                        moved = true;
                    }
                }
            }
            // 2. Label-Node avoidance
            labels.forEach(l => {
                const lw = Math.max(120, (l.text?.length || 0) * 10 + 24);
                nodes.forEach(n => {
                    const nxCenter = n.x + CONFIG.cardWidth / 2;
                    const nyCenter = n.y + CONFIG.cardHeight / 2;
                    const hOverlap = Math.abs(l.x - nxCenter) < (lw + CONFIG.cardWidth) / 2 + 10;
                    const vOverlap = Math.abs(l.y - nyCenter) < (28 + CONFIG.cardHeight) / 2 + 10;
                    if (hOverlap && vOverlap) {
                        if (l.y < nyCenter) l.y -= 25;
                        else l.y += 25;
                        moved = true;
                    }
                });
            });
            if (!moved) break;
        }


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

    useEffect(() => {
        setIsFullscreen(isStandaloneRoute);
    }, [isStandaloneRoute]);

    const toggleFullscreen = () => {
        if (!isStandaloneRoute) {
            navigate('/family-tree');
        } else {
            navigate(-1);
        }
    };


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
        <div className={`flex flex-col ${isStandaloneRoute ? 'h-screen w-screen' : 'h-[calc(100vh-theme(spacing.16))]'} bg-gray-50 overflow-hidden`}>
            {/* 1. Green Banner */}
            {/* <div className="bg-[#10b981] text-white p-6 md:p-8 rounded-xl mx-4 mt-4 shadow-sm shrink-0">
                <h1 className="text-2xl md:text-3xl font-bold mb-2">Explore Your Roots</h1>
                <p className="opacity-90">Discover, Connect, and celebrate your heritage with our interactive family tree explorer</p>
            </div> */}

            <div className={`flex-1 flex flex-col ${isStandaloneRoute ? 'p-0' : 'p-4'} overflow-hidden min-h-0`}>
                {/* 2. Header Row: Title + Search - Hidden in standalone route */}
                {!isStandaloneRoute && (
                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-4 shrink-0">
                        <h2 className="text-xl font-bold text-gray-800">Your Family Tree</h2>

                        {/* Smart Search Bar */}
                        <div className="w-full lg:w-auto flex-1 max-w-3xl">
                            <div className="flex items-center bg-white rounded-lg border border-gray-200 shadow-sm p-1">
                                <div className="flex items-center gap-2 px-3 border-r border-gray-100 hidden sm:flex">
                                    <Search className="text-[#10b981]" size={18} />
                                    <div className="flex flex-col leading-tight">
                                        <span className="text-xs font-bold text-gray-700">Smart Search</span>
                                        <span className="text-[10px] text-gray-500">Find family members</span>
                                    </div>
                                </div>
                                <Input
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search by name"
                                    className="border-none shadow-none focus-visible:ring-0 flex-1 h-9"
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                />
                                {/* Pagination Controls if results > 0 */}
                                {searchResults.length > 0 && (
                                    <div className="flex items-center gap-1 px-2 border-l border-gray-100">
                                        <Button variant="ghost" size="icon" onClick={goToPrevious} className="h-8 w-8"><ChevronLeft size={14} /></Button>
                                        <span className="text-xs text-gray-600 font-medium whitespace-nowrap">
                                            {currentIndex + 1} / {searchResults.length}
                                        </span>
                                        <Button variant="ghost" size="icon" onClick={goToNext} className="h-8 w-8"><ChevronRight size={14} /></Button>
                                    </div>
                                )}
                                <Button
                                    onClick={resetSearch}
                                    variant="ghost"
                                    size="sm"
                                    className="text-gray-400 hover:text-gray-600 px-2 h-9 ml-1"
                                    title="Clear search"
                                >
                                    <RotateCcw size={16} />
                                </Button>
                                <Button onClick={handleSearch} className=" text-white shadow-none rounded-md ml-1 h-9">
                                    Find
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* 3. Canvas Container */}
                <div
                    ref={containerRef}
                    className="relative flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
                    style={{
                        cursor: isDragging ? 'grabbing' : 'grab',
                        background: CONFIG.colors.background
                    }}
                    onMouseDown={onMouseDown}
                    onMouseMove={onMouseMove}
                    onMouseUp={onMouseUp}
                    onMouseLeave={onMouseUp}
                >
                    {/* Family Stats Card (Overlay) */}
                    {!loading && layout.nodes.length > 0 && (
                        <div
                            onMouseEnter={() => setIsStatsHovered(true)}
                            onMouseLeave={() => setIsStatsHovered(false)}
                            className={`absolute top-4 left-4 z-20 bg-white/95 backdrop-blur shadow-md border border-gray-100 rounded-xl transition-all duration-300 ease-in-out ${isStatsHovered ? 'p-4 w-auto min-w-[240px]' : 'w-[44px] h-[44px] flex items-center justify-center overflow-hidden'}`}
                        >
                            <div className="flex items-center gap-3">
                                <div className={`p-2 bg-[#10b981]/10 rounded-lg shrink-0 transition-colors ${isStatsHovered ? '' : 'bg-transparent text-[#10b981]'}`}>
                                    <Layers size={20} />
                                </div>
                                {isStatsHovered && (
                                    <div className="whitespace-nowrap opacity-100 transition-opacity duration-300">
                                        <h3 className="font-bold text-gray-800 text-sm">Family Stats</h3>
                                        <p className="text-xs text-gray-500">Overview of your family tree</p>
                                    </div>
                                )}
                            </div>

                            {isStatsHovered && (
                                <div className="flex gap-6 mt-4 pt-4 border-t border-gray-50 whitespace-nowrap opacity-100 transition-opacity duration-300">
                                    <div className="flex items-center gap-2">
                                        <Layers size={14} className="text-gray-400" />
                                        <span className="text-sm font-bold text-gray-700">{generationCount} <span className="text-xs font-normal text-gray-500">Generations</span></span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Users size={14} className="text-gray-400" />
                                        <span className="text-sm font-bold text-gray-700">{totalMembers} <span className="text-xs font-normal text-gray-500">Members</span></span>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tree Silhouette Background */}
                    <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: '100%',
                        height: '100%',
                        opacity: 0.05,
                        pointerEvents: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 0
                    }}>
                        <svg width="800" height="800" viewBox="0 0 24 24" fill="none" stroke="#2d6a4f" strokeWidth="0.5">
                            <path d="M12 19V5M12 5L9 9M12 5L15 9M12 12L7 10M12 12L17 10M12 15L8 18M12 15L16 18" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>

                    <div style={{ position: 'absolute', top: 15, right: 30, zIndex: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ display: 'flex', flexDirection: 'row', gap: 8, padding: '8px', background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(4px)', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', border: '1px solid rgba(0,0,0,0.05)' }}>
                            <button onClick={() => setZoom(z => Math.min(z + 0.1, 2))} style={{ ...btnS, padding: '8px' }} title="Zoom In">
                                <ZoomIn size={20} />
                            </button>
                            <button onClick={() => setZoom(z => Math.max(z - 0.1, 0.2))} style={{ ...btnS, padding: '8px' }} title="Zoom Out">
                                <ZoomOut size={20} />
                            </button>
                            <div style={{ height: '1px', background: 'rgba(0,0,0,0.05)', margin: '4px 0' }} />
                            <button
                                onClick={() => {
                                    resetSearch();
                                    fetchFamilyData(null);
                                }}
                                style={{ ...btnS, padding: '8px' }}
                                title="Reset View"
                            >
                                <RotateCcw size={20} />
                            </button>
                            {layout.nodes.length > 0 && (
                                <>
                                    <div style={{ height: '1px', background: 'rgba(0,0,0,0.05)', margin: '4px 0' }} />
                                    <button onClick={handleExport} style={{ ...btnS, padding: '8px' }} title="Export GEDCOMX">
                                        <Download size={20} />
                                    </button>
                                    <button onClick={toggleFullscreen} style={{ ...btnS, padding: '8px' }} title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}>
                                        {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Empty State UI */}
                    {!loading && layout.nodes.length === 0 && (
                        <div style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            zIndex: 20,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 32,
                            width: '100%',
                            maxWidth: '600px',
                            pointerEvents: 'none'
                        }}>
                            <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: 16,
                                textAlign: 'center'
                            }}>
                                <h2 style={{
                                    fontSize: '2.5rem',
                                    fontWeight: 800,
                                    color: '#1e293b', // Dark slate for light theme
                                    letterSpacing: '-0.02em',
                                    margin: 0
                                }}>
                                    Start Your Family Tree
                                </h2>
                                <div style={{
                                    display: 'flex',
                                    gap: 20,
                                    pointerEvents: 'auto',
                                    marginTop: 8
                                }}>
                                    <label
                                        className="group relative overflow-hidden" style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 12,
                                            padding: '10px 32px',
                                            background: '#f1f5f9', // Slate 100
                                            border: '1px solid #e2e8f0', // Slate 200
                                            borderRadius: '12px',
                                            cursor: importing ? 'wait' : 'pointer',
                                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                            color: '#334155', // Slate 700
                                            fontWeight: 600,
                                            fontSize: '1.05rem',
                                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                                        }}>
                                        <div style={{
                                            position: 'absolute',
                                            inset: 0,
                                            background: 'linear-gradient(to right, rgba(255,255,255,0), rgba(255,255,255,0.5), rgba(255,255,255,0))',
                                            transform: 'translateX(-100%)',
                                            transition: 'transform 0.5s ease',
                                        }} className="group-hover:translate-x-full" />

                                        {importing ? <Loader2 className="animate-spin" size={22} /> : <Upload size={22} />}
                                        <span>{importing ? 'Importing...' : 'Import GEDCOMX'}</span>
                                        <input type="file" accept="" hidden onChange={handleImport} disabled={importing} />
                                    </label>

                                    <Button
                                        onClick={() => {
                                            setIsDialogOpen(true);
                                            setDialogType('root');
                                            setFormData({});
                                        }}
                                    // style={{
                                    //     display: 'flex',
                                    //     alignItems: 'center',
                                    //     gap: 12,
                                    //     padding: '16px 32px',
                                    //     background: "#f1f5f9",
                                    //     color: '#202020ff',
                                    //     border: 'none',
                                    //     borderRadius: '16px',
                                    //     cursor: 'pointer',
                                    //     boxShadow: `0 10px 20px -5px ${theme.primary}66`, // 66 is approx 40% opacity
                                    //     transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                    //     fontWeight: 600,
                                    //     fontSize: '1.05rem',
                                    //     transform: 'translateY(0)'
                                    // }}
                                    // onMouseOver={(e) => {
                                    //     e.currentTarget.style.transform = 'translateY(-2px)';
                                    //     e.currentTarget.style.boxShadow = `0 20px 25px -5px ${theme.primary}80, 0 10px 10px -5px ${theme.primary}40`;
                                    // }}
                                    // onMouseOut={(e) => {
                                    //     e.currentTarget.style.transform = 'translateY(0)';
                                    //     e.currentTarget.style.boxShadow = `0 10px 15px -3px ${theme.primary}66, 0 4px 6px -2px ${theme.primary}33`;
                                    // }}
                                    // className="active:scale-95"
                                    >
                                        <RxPerson size={22} />
                                        <span>Add First Member</span>
                                    </Button>
                                </div>
                                <p style={{
                                    color: '#64748b', // Slate 500
                                    fontSize: '1.1rem',
                                    maxWidth: '480px',
                                    lineHeight: 1.6,
                                    margin: 0
                                }}>
                                    Begin your journey by adding the first family member manually, or import an existing GEDCOMX file to get started instantly.
                                </p>
                            </div>
                        </div>
                    )}


                    <Dialog open={isSpouseModeSelectionOpen} onOpenChange={setIsSpouseModeSelectionOpen}>
                        <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                    <User className="text-pink-500" size={20} />
                                    Add Spouse for {selectedNode?.name}
                                </DialogTitle>
                                <p className="text-sm text-muted-foreground">Choose how you want to add this spouse</p>
                            </DialogHeader>
                            <div className="flex flex-col gap-3 py-6">
                                <Button
                                    className="h-16 text-base font-semibold flex items-center justify-start gap-4 bg-white hover:bg-slate-50 text-slate-900 border-2 border-slate-200"
                                    onClick={() => handleSpouseModeSelect('new')}
                                >
                                    <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center text-pink-600">
                                        <Plus size={20} />
                                    </div>
                                    <div className="flex flex-col items-start leading-tight">
                                        <span>Create New Person</span>
                                        <span className="text-xs font-normal text-slate-500">Add a profile from scratch</span>
                                    </div>
                                </Button>
                                <Button
                                    className="h-16 text-base font-semibold flex items-center justify-start gap-4 bg-white hover:bg-slate-50 text-slate-900 border-2 border-slate-200"
                                    onClick={() => handleSpouseModeSelect('existing')}
                                >
                                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                                        <Users size={20} />
                                    </div>
                                    <div className="flex flex-col items-start leading-tight">
                                        <span>Select Existing Person</span>
                                        <span className="text-xs font-normal text-slate-500">Pick someone already in the tree</span>
                                    </div>
                                </Button>
                            </div>
                        </DialogContent>
                    </Dialog>

                    <Dialog open={isExistingPersonSelectionOpen} onOpenChange={setIsExistingPersonSelectionOpen}>
                        <DialogContent className="sm:max-w-[500px] flex flex-col h-[80vh]">
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                    <Users className="text-blue-500" size={20} />
                                    Select Existing Person
                                </DialogTitle>
                                <p className="text-sm text-muted-foreground">Search and select a person to add as spouse</p>
                            </DialogHeader>
                            <div className="relative mt-2">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <Input
                                    placeholder="Search by name..."
                                    className="pl-10 h-11"
                                    value={personSearch}
                                    onChange={(e) => setPersonSearch(e.target.value)}
                                />
                            </div>
                            <div
                                className="flex-1 overflow-y-auto mt-4 pr-1 space-y-2"
                                onScroll={(e) => {
                                    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
                                    if (scrollHeight - scrollTop <= clientHeight + 50 && !isFetchingPersons && hasMorePersons) {
                                        fetchPersons(personPage + 1, personSearch);
                                    }
                                }}
                            >
                                {(Array.isArray(existingPersons) ? existingPersons : []).map((person) => (
                                    <div
                                        key={person.id}
                                        onClick={() => setSelectedExistingPerson(person)}
                                        className={cn(
                                            "flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all",
                                            selectedExistingPerson?.id === person.id
                                                ? "border-pink-500 bg-pink-50/50"
                                                : "border-slate-100 hover:border-slate-300 hover:bg-slate-50"
                                        )}
                                    >
                                        <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-200 shrink-0">
                                            {person.profileThumbnailUrl ? (
                                                <img src={person.profileThumbnailUrl} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-slate-400">
                                                    <User size={20} />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="font-semibold text-slate-900 truncate">{person.given_name || person.name}</div>
                                            <div className="text-xs text-slate-500 flex items-center gap-2">
                                                <span className="capitalize">{person.gender}</span>
                                                {person.birth_year && <span>• {person.birth_year}</span>}
                                            </div>
                                        </div>
                                        {(selectedExistingPerson?.id === person.id || selectedExistingPerson?.personKey === person.personKey) && (
                                            <Check className="text-pink-600 shrink-0" size={20} />
                                        )}
                                    </div>
                                ))}
                                {isFetchingPersons && (
                                    <div className="flex justify-center py-4">
                                        <Loader2 className="animate-spin text-slate-400" size={24} />
                                    </div>
                                )}
                                {!isFetchingPersons && existingPersons.length === 0 && (
                                    <div className="text-center py-10 text-slate-400 italic">
                                        No people found
                                    </div>
                                )}
                                {!isFetchingPersons && !hasMorePersons && existingPersons.length > 0 && (
                                    <div className="text-center py-4 text-slate-300 text-xs">
                                        End of list
                                    </div>
                                )}
                            </div>
                            <DialogFooter className="mt-4 pt-4 border-t">
                                <Button
                                    variant="ghost"
                                    onClick={() => setIsExistingPersonSelectionOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    className="bg-slate-900 hover:bg-slate-800"
                                    disabled={!selectedExistingPerson}
                                    onClick={handleExistingSpouseConfirm}
                                >
                                    Next: Marriage Details
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>

                    <Dialog open={isExistingSpouseDetailsDialogOpen} onOpenChange={setIsExistingSpouseDetailsDialogOpen}>
                        <DialogContent className="sm:max-w-[500px]">
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                    <Heart className="text-pink-500" size={20} />
                                    Marriage Details
                                </DialogTitle>
                                <p className="text-sm text-muted-foreground">Enter relationship details for {selectedNode?.name} and {selectedExistingPerson?.given_name || selectedExistingPerson?.name}</p>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="partnerStartDate">Marriage Date</Label>
                                    <Input
                                        id="partnerStartDate"
                                        type="date"
                                        value={existingSpouseDetails.partnerStartDate}
                                        onChange={(e) => setExistingSpouseDetails(prev => ({ ...prev, partnerStartDate: e.target.value }))}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="marriage_place_country">Country</Label>
                                    <Select
                                        name="marriage_place_country"
                                        value={countryIso}
                                        onValueChange={handleCountryChange}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select country" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Country.getAllCountries().map((country) => (
                                                <SelectItem key={country.isoCode} value={country.isoCode}>
                                                    {country.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="marriage_place_state">State</Label>
                                        <Select
                                            name="marriage_place_state"
                                            disabled={!countryIso}
                                            value={stateIso}
                                            onValueChange={handleStateChange}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select state" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {countryIso && State.getStatesOfCountry(countryIso).map((state) => (
                                                    <SelectItem key={state.isoCode} value={state.isoCode}>
                                                        {state.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="marriage_place_city">City</Label>
                                        <Input
                                            id="marriage_place_city"
                                            value={existingSpouseDetails.marriage_place_city}
                                            onChange={(e) => setExistingSpouseDetails(prev => ({ ...prev, marriage_place_city: e.target.value }))}
                                            placeholder="Trivandrum"
                                        />
                                    </div>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="ghost" onClick={() => {
                                    setIsExistingSpouseDetailsDialogOpen(false);
                                    setIsExistingPersonSelectionOpen(true);
                                }}>
                                    Back
                                </Button>
                                <Button
                                    className="bg-slate-900 hover:bg-slate-800"
                                    onClick={handleExistingSpouseDetailsSubmit}
                                >
                                    Create Relationship
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>

                    <Dialog open={isParentSelectionOpen} onOpenChange={setIsParentSelectionOpen}>
                        <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                                <DialogTitle>Add parent for {parentSelectionNode?.name}</DialogTitle>
                                <p className="text-sm text-muted-foreground">Select which parent to add</p>
                            </DialogHeader>
                            <div className="flex gap-4 py-6">
                                {(!parentSelectionNode?.parents?.father || parentSelectionNode?.parents?.father?.isUnknown) && (
                                    <Button
                                        className="flex-1 h-24 text-lg font-semibold flex flex-col gap-2 bg-white hover:bg-slate-50 text-slate-900 border-2 border-slate-200"
                                        onClick={() => handleParentTypeSelection('father')}
                                    >
                                        Father
                                    </Button>
                                )}
                                {(!parentSelectionNode?.parents?.mother || parentSelectionNode?.parents?.mother?.isUnknown) && (
                                    <Button
                                        className="flex-1 h-24 text-lg font-semibold flex flex-col gap-2 bg-white hover:bg-slate-50 text-slate-900 border-2 border-slate-200"
                                        onClick={() => handleParentTypeSelection('mother')}
                                    >
                                        Mother
                                    </Button>
                                )}
                            </div>
                        </DialogContent>
                    </Dialog>

                    <Dialog open={isMarriageSelectionOpen} onOpenChange={setIsMarriageSelectionOpen}>
                        <DialogContent className="sm:max-w-[520px]">
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-2 text-xl font-bold">
                                    <Heart className="text-pink-500 fill-pink-500" size={24} />
                                    Which Marriage Should This Child Belong To?
                                </DialogTitle>
                                <p className="text-sm text-muted-foreground mt-2">
                                    {marriageSelectionNode?.name} has multiple marriages. Select which marriage this child belongs to.
                                </p>
                            </DialogHeader>
                            <div className="py-2">
                                <RadioGroup
                                    value={selectedSpouseInDialog}
                                    onValueChange={setSelectedSpouseInDialog}
                                    className="space-y-3"
                                >
                                    {spouseData?.map((spouse: any) => (
                                        <div key={spouse.personKey} className="relative group">
                                            <RadioGroupItem
                                                value={spouse.personKey}
                                                id={spouse.personKey}
                                                className="peer sr-only"
                                            />
                                            <Label
                                                htmlFor={spouse.personKey}
                                                className="flex flex-col gap-1 p-4 border-2 rounded-xl cursor-pointer transition-all border-slate-100 peer-data-[state=checked]:border-pink-500 peer-data-[state=checked]:bg-pink-50/30 hover:bg-slate-50"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="flex items-center gap-2 font-semibold text-slate-800 text-base">
                                                        <Heart size={16} className="text-pink-400" />
                                                        {marriageSelectionNode?.name} & {spouse.given_name}
                                                    </div>
                                                </div>
                                                {spouse.childCount !== undefined && (
                                                    <div className="flex items-center gap-2 text-sm text-slate-500 pl-6">
                                                        <Users size={14} className="text-slate-400" />
                                                        {spouse.childCount} {spouse.childCount === 1 ? 'child' : 'children'} from this marriage
                                                    </div>
                                                )}
                                            </Label>
                                        </div>
                                    ))}

                                    {/* Static Unknown Option */}
                                    <div className="relative group">
                                        <RadioGroupItem
                                            value="UNKNOWN"
                                            id="UNKNOWN"
                                            className="peer sr-only"
                                        />
                                        <Label
                                            htmlFor="UNKNOWN"
                                            className="flex flex-col gap-1 p-4 border-2 rounded-xl cursor-pointer transition-all border-slate-100 peer-data-[state=checked]:border-pink-500 peer-data-[state=checked]:bg-pink-50/30 hover:bg-slate-50"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="flex items-center gap-2 font-semibold text-slate-800 text-base">
                                                    <Heart size={16} className="text-pink-400" />
                                                    {marriageSelectionNode?.name} & Unknown
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-slate-500 pl-6">
                                                <Users size={14} className="text-slate-400" />
                                                Select if spouse is unknown
                                            </div>
                                        </Label>
                                    </div>
                                </RadioGroup>
                            </div>
                            <DialogFooter className="mt-4">
                                <Button
                                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-6 rounded-xl"
                                    disabled={!selectedSpouseInDialog}
                                    onClick={() => handleMarriageSelection(selectedSpouseInDialog)}
                                >
                                    Confirm & Next
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>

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
                                {/* Connection Paths */}
                                {layout.edges.filter(e => e.type !== 'label').map(e => (
                                    <path
                                        key={e.id}
                                        d={e.d}
                                        stroke={e.color}
                                        strokeWidth="3"
                                        fill={e.fill || "none"}
                                        strokeLinecap="round"
                                        style={{ transition: 'all 0.3s ease' }}
                                    />
                                ))}

                                {/* Relationship Labels (On Top with Dynamic Width) */}
                                {layout.edges.filter(e => e.type === 'label').map(e => {
                                    const labelWidth = Math.max(120, (e.text?.length || 0) * 10 + 24);
                                    return (
                                        <g key={e.id}>
                                            <rect
                                                x={e.x - labelWidth / 2}
                                                y={e.y - 14}
                                                width={labelWidth}
                                                height="28"
                                                rx="14"
                                                fill="#fff"
                                                stroke={e.color || "#000"}
                                                strokeWidth="2"
                                            />

                                            <text
                                                x={e.x}
                                                y={e.y}
                                                fill="#000"
                                                fontSize="16"
                                                textAnchor="middle"
                                                alignmentBaseline="middle"
                                                fontWeight="600"
                                                style={{ letterSpacing: '0.02em', pointerEvents: 'none' }}
                                            >
                                                {e.text}
                                            </text>
                                        </g>
                                    );
                                })}
                            </svg>
                            {layout.nodes.length > 0 && layout.nodes.map(n => (
                                <FamilyNode
                                    key={`${n.id}-${n.x}-${n.y}`}
                                    {...n}
                                    onAddParent={handleAddParent}
                                    onAddSpouse={handleAddSpouse}
                                    onAddChild={handleAddChild}
                                    onDelete={handleDelete}
                                    onEdit={handleEdit}
                                    isHighlighted={n.id === highlightedNodeId}
                                    onHiddenRelativesClick={(id) => fetchFamilyData(id)}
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
                        setIsEditMode={setIsEditMode}
                        setSelectedNode={setSelectedNode}
                        spouses={spouseData}
                        children={childrenData}
                        fixedGender={fixedGender}
                        basePersonName={selectedNode?.name}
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
            </div>
        </div>
    );
}



