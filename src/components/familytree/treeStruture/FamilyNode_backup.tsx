import { memo, useState } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Button } from "@/components/ui/button";
import { AppNodeData, FamilyNodeData } from './types';
import { AddFamilyMemberDialog } from '@/components/explore/AddFamilyMemberDialog';
import { apiPost, apiGet, apiPatch, apiDelete } from '@/api/commonApi';
import { FAMILY_TREE_ENDPOINT } from '@/api/endpoint';
import { useToggle } from '@/contexts/ToggleContext';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useSearch } from '@/contexts/SearchContext';

const FamilyNode: React.FC<NodeProps<FamilyNodeData>> = ({ data, id }) => {
  const gender =
    data.gender || (data?.id?.includes('|महिला|') ? 'महिला' : 'पुरुष');

  const genderBg =
    gender === 'female' || gender === 'महिला'
      ? 'bg-orange-100'
      : 'bg-blue-100';

  const isShadow = data.isShadow;
  const isHighlighted = data.isHighlighted;
  const userRole = localStorage?.getItem('familya_role');

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogType, setDialogType] =
    useState<'parent' | 'spouse' | 'child' | null>(null);
  const [formData, setFormData] = useState<any>({ attachChildrenKeys: []});
  const [isEditMode, setIsEditMode] = useState(false);
  const [spouseData, setSpouseData] = useState<any>(null);
  const [childrenData, setChildrenData] = useState<any>(null);
  const { setLineagePath, setHighlightedNodeId, nodes, edges } = useSearch();
  const { toggle } = useToggle();
 

  /* ---------------- LINEAGE PATH ---------------- */

  const calculateLineagePath = (nodeId: string): any[] => {
    const path: any[] = [];
    let currentNodeId: string | undefined = nodeId;

    while (currentNodeId) {
      const currentNode = nodes.find(n => n.id === currentNodeId);
      if (!currentNode) break;

      path.unshift(currentNode);

      const parentEdge = edges.find(
        e => e.id.startsWith('child_UNION_') && e.target === currentNodeId
      );

      if (!parentEdge) break;

      const unionId = parentEdge.source;
      const parents = edges
        .filter(e => e.id.startsWith('spouse_') && e.target === unionId)
        .map(e => e.source);

      const maleParent = nodes.find(
        n => parents.includes(n.id) && n.data.gender === 'पुरुष'
      );

      currentNodeId = maleParent?.id || parents[0];
    }

    return path;
  };

  /* ---------------- CLICK HANDLER ---------------- */

  const handleNodeClick = async () => {
    if (isShadow) return;

    if (userRole === 'user') {
      try {
        const response = await apiGet(
          `${FAMILY_TREE_ENDPOINT.GET_BY_ID}/${id}`
        );
        const person = response?.data?.person;

        setFormData({
          ...person,
          personKey: person?.personKey,
          withSpouseKey: person?.withSpouseKey || '',
        });

        setIsEditMode(true);
        setIsDialogOpen(true);
      } catch (err) {
        console.error(err);
      }
    }

    if (userRole === 'heritage-guide') {
      const path = calculateLineagePath(id);
      setLineagePath(path);
      setHighlightedNodeId(id);
    }
  };

  /* ---------------- ADD / EDIT ---------------- */
  console.log("spouseData",spouseData)
  const getpersonObject = async () => {
     try {
        const response = await apiGet(
          `${FAMILY_TREE_ENDPOINT.GET_BY_ID}/${id}`
        );
        const data = response?.spouses?.map((item)=>({
          personKey: item?.personKey,
          name: item?.given_name,
        }))

         const childrenData = response?.children
      ?.filter((item: any) => (item.parents?.length ?? 0) < 2)
      ?.map((item: any) => ({
        personKey: item.child.personKey,
        name: item.child.given_name,
      }));
        setSpouseData(data);
        setChildrenData(childrenData);

      } catch (err) {
        console.error(err);
      }
  }

  const handleAddMemberClick = (type: 'parent' | 'spouse' | 'child') => {
    if(type==='spouse' || type==='child'){
      getpersonObject();
    }
    setDialogType(type);
    setIsEditMode(false);
    setIsDialogOpen(true);
  };

  const handleDialogSubmit = async (payload: any) => {
    try {
      if (isEditMode) {
        const { withSpouseKey, attachChildrenKeys, ...rest } = payload;
        await apiPatch(
          `${FAMILY_TREE_ENDPOINT.FAMILY_RELATIVE_UPDATE}/${id}`,
          { ...rest, familyKey: data.familyKey }
        );
      } else {
        await apiPost(FAMILY_TREE_ENDPOINT.FAMILY_RELATIVE_CREATE, {
          person: payload,
          familyKey: data.familyKey,
          withSpouseKey: payload.withSpouseKey,
          basePersonKey: id,
          relation: dialogType,
          attachChildrenKeys: payload.attachChildrenKeys || [],
        });
      }
      toggle();
    } finally {
      setIsDialogOpen(false);
      setFormData({attachChildrenKeys:[]})
    }
  };

  const handleDelete = async () => {
    await apiDelete(`${FAMILY_TREE_ENDPOINT.FAMILY_RELATIVE_DELETE}/${id}`);
    toggle();
  };
  const children = [
  {
    personKey: "P_9a12bc34_child_1",
    name: "Aarav Sharma",
  },
  {
    personKey: "P_4f78de90_child_2",
    name: "Ananya Sharma",
  },
  {
    personKey: "P_c312ab89_child_3",
    name: "Rohit Sharma",
  },
  {
    personKey: "P_88fe231a_child_4",
    name: "Kavya Sharma",
  },
];


  /* ---------------- UI ---------------- */

  return (
    <>
      <Handle type="target" position={Position.Top} className="!bg-gray-400 w-2 h-2" />

      <HoverCard>
        <HoverCardTrigger asChild>
          <div onClick={handleNodeClick} className="cursor-pointer">
            <div
              className={`
                w-[150px] h-[200px] rounded-xl bg-white text-center
                transition-all duration-200
                ${isShadow
                  ? 'border border-gray-300 bg-gray-50 hover:bg-gray-100'
                  : 'border border-gray-200 shadow-sm'}
                ${isHighlighted ? 'ring-2 ring-yellow-400 shadow-lg' : ''}
              `}
            >
              {/* AVATAR / SHADOW PLACEHOLDER */}
              <div className="flex justify-center mb-3 px-3 pt-3">
                {isShadow ? (
                  <div className="w-full h-[110px] flex flex-col items-center justify-center border  border-gray-400 rounded-lg text-gray-500">
                    <div className="h-9 w-9 flex items-center justify-center rounded-full border  border-gray-400 mb-1">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m7-7H5" />
                      </svg>
                    </div>

                    <div className="text-[13px] font-medium">
                      Add {gender === 'female' || gender === 'महिला'
                        ? 'Mother'
                        : 'Father'}
                    </div>
                  </div>
                ) : (
                  <div className={`flex justify-center rounded-md py-3 ${genderBg}`}>
                    <img
                      src={
                        gender === 'female' || gender === 'महिला'
                          ? '/female.png'
                          : '/male.png'
                      }
                      style={{ height: 90 }}
                      alt=""
                    />
                  </div>
                )}
              </div>

              {/* NAME */}
              <div className="text-[15px] font-semibold text-gray-800 truncate px-2">
                {data.name}
              </div>

              {/* GENDER */}
              <div className="mt-0.5 text-[11px] uppercase tracking-wider text-gray-400">
                {gender}
              </div>
            </div>
          </div>
        </HoverCardTrigger>

        {/* ACTION MENU */}
        {userRole === 'user' && !isShadow && (
          <HoverCardContent className="w-[350px] px-4">
            <div className="flex flex-col space-y-2">
              <Button size="sm" variant="outline" onClick={() => handleAddMemberClick('parent')}>
                + Parent
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleAddMemberClick('spouse')}>
                + Spouse
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleAddMemberClick('child')}>
                + Child
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button size="sm" variant="destructive">
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </HoverCardContent>
        )}
      </HoverCard>

      <Handle type="source" position={Position.Bottom} className="!bg-gray-400 w-2 h-2" />

      <AddFamilyMemberDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSubmit={handleDialogSubmit}
        relationType={dialogType}
        id={id}
        formData={formData}
        setFormData={setFormData}
        isEditMode={isEditMode}
        spouses={spouseData || []}
        children={childrenData || []}
      />
    </>
  );
};

export default memo(FamilyNode);


// import { memo, useState } from 'react';
// import { Handle, Position, NodeProps } from 'reactflow';
// import {
//   HoverCard,
//   HoverCardContent,
//   HoverCardTrigger,
// } from "@/components/ui/hover-card";
// import { Button } from "@/components/ui/button";
// import { AppNodeData,  FamilyNodeData } from './types';
// import { AddFamilyMemberDialog } from '@/components/explore/AddFamilyMemberDialog';
// import { apiPost, apiGet, apiPatch, apiDelete } from '@/api/commonApi';
// import { FAMILY_TREE_ENDPOINT } from '@/api/endpoint';
// import { useToggle } from '@/contexts/ToggleContext';
// import {
//   AlertDialog,
//   AlertDialogAction,
//   AlertDialogCancel,
//   AlertDialogContent,
//   AlertDialogDescription,
//   AlertDialogFooter,
//   AlertDialogHeader,
//   AlertDialogTitle,
//   AlertDialogTrigger,
// } from "@/components/ui/alert-dialog";
// import { useSearch } from '@/contexts/SearchContext';

// const MaleAvatar = () => (
//   <div className="h-14 w-14 rounded-full bg-blue-100 flex items-center justify-center">
//     <svg viewBox="0 0 24 24" className="h-8 w-8 text-blue-500" fill="currentColor">
//       <path d="M12 12a5 5 0 100-10 5 5 0 000 10z" />
//       <path d="M4 22a8 8 0 1116 0H4z" />
//     </svg>
//   </div>
// );

// const FemaleAvatar = () => (
//   <div className="h-14 w-14 rounded-full bg-orange-100 flex items-center justify-center">
//     <svg viewBox="0 0 24 24" className="h-8 w-8 text-orange-500" fill="currentColor">
//       <path d="M12 12a5 5 0 100-10 5 5 0 000 10z" />
//       <path d="M4 22a8 8 0 1116 0H4z" />
//     </svg>
//   </div>
// );

// const FamilyNode: React.FC<NodeProps<FamilyNodeData>> = ({ data, id }) => {
//   const gender = data.gender || (data?.id?.includes('|महिला|') ? 'महिला' : 'पुरुष');
//   const genderBg = gender === 'महिला' ? 'bg-orange-100' : 'bg-blue-100';
//   const isOrphan = data.isOrphan;
//   const isHighlighted = data.isHighlighted;
//   const userRole = localStorage?.getItem('familya_role');
//   const [isDialogOpen, setIsDialogOpen] = useState(false);
//   const [dialogType, setDialogType] = useState<'parent' | 'spouse' | 'child' | null>(null);
//   const [formData, setFormData] = useState<any>({});
//   const [isEditMode, setIsEditMode] = useState(false);
//   const { setLineagePath, setHighlightedNodeId, nodes, edges } = useSearch();
//   const { toggle } = useToggle();
//   const isShadow = data.isShadow;

//   console.log("data",data)
//     const calculateLineagePath = (nodeId: string): Node<AppNodeData>[] => {
//       const path: Node<AppNodeData>[] = [];
//       let currentNodeId = nodeId;

//       while (currentNodeId) {
//         const currentNode = nodes.find((node) => node.id === currentNodeId);
//         if (currentNode) {
//           path.unshift(currentNode);

//           // Find parent edges (child_UNION_ edges)
//           const parentEdges = edges.filter(
//             (edge) => edge.id.startsWith("child_UNION_") && edge.target === currentNodeId
//           );

//           if (parentEdges.length > 0) {
//             const unionId = parentEdges[0].source;

//             // Find spouse edges to get parent nodes
//             const parentNodes = edges
//               .filter((edge) => edge.id.startsWith("spouse_") && edge.target === unionId)
//               .map((edge) => edge.source);

//             // Prioritize male parent
//             const maleParent = nodes.find(
//               (node) => parentNodes.includes(node.id) && node.data.gender === "पुरुष"
//             );

//             // Set currentNodeId to the parent for the next iteration
//             currentNodeId = maleParent ? maleParent.id : parentNodes[0];
//           } else {
//             // No more parents, break the loop
//             currentNodeId = undefined;
//           }
//         } else {
//           currentNodeId = undefined;
//         }
//       }

//       return path;
//     };




//   const handleNodeClick = async () => {
//      if (isShadow) return;
//     if (userRole === 'user') {
//       try {
//         const response = await apiGet(`${FAMILY_TREE_ENDPOINT.GET_BY_ID}/${id}`);
//         const personData = response?.data?.person;

//         const populatedFormData = {
//           given_name: personData?.given_name || "",
//           gender: personData?.gender || "",
//           occupation: personData?.occupation || "",
//           phone: personData.phone || "",
//           email: personData?.email || "",
//           unique_id: personData?.unique_id || "",
//           village_city: personData?.village_city || "",
//           district: personData?.district || "",
//           state: personData?.state || "",
//           country: personData?.country || "",
//           pin_code: personData?.pin_code || "",
//           birth_year: personData?.birth_year || "",
//           birth_month: personData?.birth_month || "",
//           birth_day: personData?.birth_day || "",
//           birth_is_estimated: personData.birth_is_estimated || false,
//           is_alive: personData?.is_alive || true,
//           death_year: personData?.death_year || "",
//           death_month: personData?.death_month || "",
//           death_day: personData?.death_day || "",
//           gotra: personData?.gotra || "",
//           caste: personData?.caste || "",
//           connected_to_family_rituals: personData?.connected_to_family_rituals || false,
//           personKey: personData?.personKey,
//           withSpouseKey: personData?.withSpouseKey || "",
//         };

//         setFormData(populatedFormData);
//         setIsEditMode(true);
//         setDialogType(null);
//         setIsDialogOpen(true);
//       } catch (error) {
//         console.error("Failed to fetch node data:", error);
//       }
//     }
//     if (userRole === 'heritage-guide') {
//    const path = calculateLineagePath(id);
   
//     setLineagePath(path); 
//     setHighlightedNodeId(id);
//   }
//   };

//   const handleAddMemberClick = (type: 'parent' | 'spouse' | 'child') => {
//     setDialogType(type);
//     setIsEditMode(false);
//     setIsDialogOpen(true);
//   };

//   const handleDialogSubmit = async (formData: any) => {
//     try {
//       if (isEditMode) {
//         const {withSpouseKey,...rest} = formData
//         const updateData = {...rest, familyKey: data.familyKey};
//         await apiPatch(`${FAMILY_TREE_ENDPOINT.FAMILY_RELATIVE_UPDATE}/${id}`, updateData);
//       } else {
//         const newData = {
//           person: { ...formData },
//           familyKey: data.familyKey,
//           withSpouseKey: formData.withSpouseKey,
//           basePersonKey: id,
//           relation: dialogType,
//         };
//         await apiPost(FAMILY_TREE_ENDPOINT.FAMILY_RELATIVE_CREATE, newData);
//       }
//       toggle();
//     } catch (error) {
//       console.error("Failed to submit data:", error);
//     } finally {
//       setIsDialogOpen(false);
//     }
//   };

//   const handleDelete = async () => {
//     try {
//       await apiDelete(`${FAMILY_TREE_ENDPOINT.FAMILY_RELATIVE_DELETE}/${id}`);
//       toggle();
//     } catch (error) {
//       console.error("Failed to delete node:", error);
//     }
//   };

//   return (
//     <>
//       <Handle type="target" position={Position.Top} className="!bg-gray-400 w-2 h-2" />
//       <HoverCard>
//         <HoverCardTrigger asChild>
//           <div onClick={handleNodeClick} className="cursor-pointer">
//             <div
//             className={`
//               w-[150px] h-[200px] rounded-xl bg-white text-center
//               ${isShadow
//                 ? 'border-2 border-dashed border-gray-300'
//                 : 'border border-gray-200 shadow-sm'}
//               ${isHighlighted ? 'border-yellow-500 shadow-lg' : ''}
//             `}
//             //  className={`
//             //   w-[150px] h-[200px] rounded-xl border bg-white text-center px-2 py-2
//             //   ${isShadow ? 'border-dashed border-gray-300 opacity-60' : 'border-gray-200 shadow-sm'}
//             //   ${isHighlighted ? 'border-yellow-500 shadow-lg' : ''}
//             // `}
//               // className={`w-[150px] h-[200px] rounded-xl border border-gray-200 bg-white shadow-sm text-center px-2 py-2 ${
//                 // isOrphan ? 'border-2 border-dashed border-red-300' : ''
//               // } ${isHighlighted ? 'border-2 border-yellow-500 shadow-lg' : ''}`}
//             >
//               {/* <div className={`flex justify-center mb-2 rounded-md py-3 ${genderBg}`}> */}
//               {/* <div
//                   className={`flex justify-center mb-2 rounded-md py-3
//                   ${isShadow ? 'bg-gray-100' : genderBg}`}
//                 >
//                 <img
//                   style={{ height: "100px", width: "auto" }}
//                   src={gender === 'महिला' || gender === 'female' ? '/female.png' : '/male.png'}
//                   alt=""
//                   className=""
//                 />
//               </div> */}
//               <div className="flex justify-center mb-2 rounded-md py-3">
//                 {isShadow ? (
//                   <div className="flex flex-col items-center justify-center h-[100px] w-full border-2 border-dashed border-gray-300 rounded-md text-gray-400">
//                     {/* PLUS ICON */}
//                     <svg
//                       xmlns="http://www.w3.org/2000/svg"
//                       className="h-8 w-8 mb-1"
//                       fill="none"
//                       viewBox="0 0 24 24"
//                       stroke="currentColor"
//                       strokeWidth={2}
//                     >
//                       <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
//                     </svg>

//                     {/* LABEL */}
//                     <span className="text-sm font-medium">
//                       Add {gender === 'female' || gender === 'महिला' ? 'Grandmother' : 'Grandfather'}
//                     </span>
//                   </div>
//                 ) : (
//                   <div className={`flex justify-center rounded-md  ${genderBg}`}>
//                     <img
//                       style={{ height: "100px", width: "auto" }}
//                       src={
//                         gender === 'महिला' || gender === 'female'
//                           ? '/female.png'
//                           : '/male.png'
//                       }
//                       alt=""
//                     />
//                   </div>
//                 )}
//               </div>

//               <div
//                 className="text-xl font-semibold text-gray-800 leading-tight truncate "
//                 title={data.name}
//               >
//                 {data.name}
//               </div>
//               <div className="mt-0.5 text-[16px] uppercase tracking-wide text-gray-500">
//                 {gender}
//               </div>
//             </div>
//           </div>
//         </HoverCardTrigger>
//         {userRole === 'user' && !isShadow &&  (
//           <HoverCardContent className="w-[350px] px-4">
//             <div className="flex flex-col space-y-2">
//               <Button
//                 variant="outline"
//                 size="sm"
//                 className="w-full justify-start"
//                 onClick={() => handleAddMemberClick('parent')}
//               >
//                 + Parent
//               </Button>
//               <Button
//                 variant="outline"
//                 size="sm"
//                 className="w-full justify-start"
//                 onClick={() => handleAddMemberClick('spouse')}
//               >
//                 + Spouse
//               </Button>
//               <Button
//                 variant="outline"
//                 size="sm"
//                 className="w-full justify-start"
//                 onClick={() => handleAddMemberClick('child')}
//               >
//                 + Child
//               </Button>
//               <AlertDialog>
//                 <AlertDialogTrigger asChild>
//                   <Button
//                     variant="destructive"
//                     size="sm"
//                     className="w-full justify-start"
//                   >
//                     Delete
//                   </Button>
//                 </AlertDialogTrigger>
//                 <AlertDialogContent>
//                   <AlertDialogHeader>
//                     <AlertDialogTitle>Are you sure?</AlertDialogTitle>
//                     <AlertDialogDescription>
//                       This action cannot be undone. This will permanently delete this family member.
//                     </AlertDialogDescription>
//                   </AlertDialogHeader>
//                   <AlertDialogFooter>
//                     <AlertDialogCancel>Cancel</AlertDialogCancel>
//                     <AlertDialogAction onClick={handleDelete}>
//                       Delete
//                     </AlertDialogAction>
//                   </AlertDialogFooter>
//                 </AlertDialogContent>
//               </AlertDialog>
//             </div>
//           </HoverCardContent>
//         )}
//       </HoverCard>
//       <Handle type="source" position={Position.Bottom} className="!bg-gray-400 w-2 h-2" />
//       <AddFamilyMemberDialog
//         isOpen={isDialogOpen}
//         onClose={() => setIsDialogOpen(false)}
//         onSubmit={handleDialogSubmit}
//         relationType={dialogType}
//         id={id}
//         formData={formData}
//         setFormData={setFormData}
//         isEditMode={isEditMode}
//         spouses={data?.spouses || []}
//       />
//     </>
//   );
// };

// export default memo(FamilyNode);



