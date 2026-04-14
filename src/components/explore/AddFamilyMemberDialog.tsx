import { useEffect, useState } from "react";
import Cropper from "react-easy-crop";
import ReactDOM from "react-dom";
import { ZoomOut, ZoomIn, RotateCcw, RotateCw, RefreshCw } from "lucide-react";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Country, State }  from 'country-state-city';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Camera, User, X, Loader2 } from "lucide-react";
import { apiGet, apiPost } from "@/api/commonApi";
import { FAMILY_TREE_ENDPOINT } from "@/api/endpoint";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";

const cleanIdForBackend = (id: string | null | undefined): string | undefined => {
    if (typeof id !== 'string') return id || undefined;
    return id.replace(/\(\d+\)$/, '');
};

interface AddFamilyMemberDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any, shouldClose?: boolean) => Promise<any>;
  relationType: 'parent' | 'spouse' | 'child' | 'root' | null;
  id?: string;
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  isEditMode: boolean;
  setIsEditMode: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedNode: React.Dispatch<React.SetStateAction<any>>;
  spouses?: any[];
   children?: { personKey: string; given_name: string }[];
   fixedGender?: 'male' | 'female' | null;
   basePersonName?: string;
}

export const AddFamilyMemberDialog = ({
  isOpen,
  onClose,
  onSubmit,
  relationType,
  formData,
  setFormData,
  isEditMode,
  setIsEditMode,
  setSelectedNode,
  spouses,
  children,
  fixedGender,
  basePersonName,
}: AddFamilyMemberDialogProps) => {
  const { toast } = useToast();

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);

  // Cropper specific state
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [tempImageUrl, setTempImageUrl] = useState<string>("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev: any) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev: any) => ({ ...prev, [name]: value }));
    // Clear error when user selects validation
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const toggleChildSelection = (childKey: string) => {
  setFormData((prev: any) => {
    const current = prev.attachChildrenKeys || [];
    return {
      ...prev,
      attachChildrenKeys: current.includes(childKey)
        ? current.filter((k: string) => k !== childKey)
        : [...current, childKey],
    };
  });
};

  useEffect(() => {
    if (isOpen) {
     setErrors({});
     setImageFile(null);
     setImagePreview("");

     const currentId = formData?.personKey || formData?.id;
      if (isEditMode && currentId) {
        apiGet(FAMILY_TREE_ENDPOINT.GET_MEDIA, { personKey: cleanIdForBackend(currentId) }).then((res: any) => {
          if (res.success && (res.profileThumbnail || res.profileImage)) {
            setImagePreview(res.profileThumbnail || res.profileImage);
          }
        }).catch(err => console.error("Failed to fetch image preview", err));
      }
     
     // Initialize ISO codes if editing or pre-filled
     if (formData?.country) {
         const foundCountry = Country.getAllCountries().find(c => c.name === formData.country);
         if (foundCountry) {
             setCountryIso(foundCountry.isoCode);
             if (formData.state) {
                 const foundState = State.getStatesOfCountry(foundCountry.isoCode).find(s => s.name === formData.state);
                 if (foundState) setStateIso(foundState.isoCode);
                 else setStateIso("");
             } else {
                 setStateIso("");
             }
         } else {
             setCountryIso("");
             setStateIso("");
         }
     } else {
         setCountryIso("");
         setStateIso("");
     }
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && isEditMode && spouses && spouses.length === 1) {
      const spouse = spouses[0];
      setFormData((prev: any) => {
        // Only set if not already set to avoid loops or overwriting user changes
        if (prev.spouseKey === spouse.personKey) return prev;
        return {
          ...prev,
          spouseKey: spouse.personKey,
          partnerStartDate: spouse.partnerStartDate || "",
          partnerEndDate: spouse.partnerEndDate || "",
          marriage_place_city: spouse.marriage_place_city || "",
          marriage_place_state: spouse.marriage_place_state || "",
          marriage_place_country: spouse.marriage_place_country || "",
          divorce_place_city: spouse.divorce_place_city || "",
          divorce_place_state: spouse.divorce_place_state || "",
          divorce_place_country: spouse.divorce_place_country || ""
        };
      });
    }
  }, [isOpen, isEditMode, spouses, setFormData]);

  const validateBasicInfo = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData?.given_name?.trim()) {
      newErrors.given_name = "Full Name is required";
    }

    if (!fixedGender && !formData?.gender) {
      newErrors.gender = "Gender is required";
    }

    if (formData?.email?.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = "Invalid email address";
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return false;
    }
    return true;
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        setErrors(prev => ({ ...prev, image: "Supported formats: JPEG, JPG, PNG, WEBP" }));
        return;
      }
      
      const MAX_SIZE = 5 * 1024 * 1024; // 5MB
      if (file.size > MAX_SIZE) {
        setErrors(prev => ({ ...prev, image: "Max file size allowed is 5MB" }));
        return;
      }

      setTempImageUrl(URL.createObjectURL(file));
      setCropModalOpen(true);
      if (errors.image) setErrors(prev => ({ ...prev, image: "" }));
    }
  };

  const removeImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImageFile(null);
    setImagePreview("");
    setTempImageUrl("");
    // Also reset input value so user can select the same file again
    const input = document.getElementById('person-image-upload') as HTMLInputElement;
    if (input) input.value = '';
  };

  const getCroppedImg = async (imageSrc: string, pixelCrop: any, rotation = 0): Promise<Blob> => {
    const createImage = (url: string): Promise<HTMLImageElement> =>
      new Promise((resolve, reject) => {
        const image = new window.Image();
        image.crossOrigin = "anonymous";
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = url;
      });

    const image = await createImage(imageSrc);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No 2d context");

    const size = Math.max(pixelCrop.width, pixelCrop.height);
    canvas.width = size;
    canvas.height = size;
    
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      -size / 2,
      -size / 2,
      size,
      size
    );
    ctx.restore();

    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Canvas is empty'));
          return;
        }
        resolve(blob);
      }, "image/jpeg", 0.92);
    });
  };

  const handleCropSave = async () => {
    if (!tempImageUrl || !croppedAreaPixels) return;
    try {
      const croppedBlob = await getCroppedImg(tempImageUrl, croppedAreaPixels, rotation);
      const file = new File([croppedBlob], "profile_photo.jpg", { type: "image/jpeg" });
      setImageFile(file);
      setImagePreview(URL.createObjectURL(croppedBlob));
      setCropModalOpen(false);
      if (errors.image) setErrors(prev => ({ ...prev, image: "" }));
    } catch (e) {
      console.error(e);
      toast({ title: "Error", description: "Crop failed", variant: "destructive" });
    }
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!validateBasicInfo()) return;

    let formDataToSubmit = { ...formData };

    // Handle Image Upload if file selected
    if (imageFile) {
      setIsUploading(true);
      const imgFormData = new FormData();
      imgFormData.append('profile_image', imageFile);
      
      try {
        const imgRes = (await apiPost(FAMILY_TREE_ENDPOINT.IMAGE_UPLOAD, imgFormData)) as any;
        if (!imgRes.success) {
          toast({ title: "Upload Failed", description: "Failed to upload image", variant: "destructive" });
          setIsUploading(false);
          return;
        }
        
        if (imgRes.imageOwnerId) {
          formDataToSubmit.imageOwnerId = imgRes.imageOwnerId;
        }
      } catch (error) {
        console.error("Image upload error", error);
        toast({ title: "Error", description: "Image upload failed", variant: "destructive" });
        setIsUploading(false);
        return;
      } finally {
        setIsUploading(false);
      }
    }

    try {
      const response = await onSubmit(formDataToSubmit, true);
      if (response?.success !== false) { // Some submit might return void or {success: true}
        onClose();
        setErrors({});
      }
    } catch (error) {
      console.error("Submit failed", error);
    }
  };

  const handleDateChange = (date: Date | undefined, prefix: 'birth' | 'death') => {
    if (date) {
      setFormData((prev: any) => ({
        ...prev,
        [`${prefix}_year`]: date.getFullYear().toString(),
        [`${prefix}_month`]: (date.getMonth() + 1).toString(),
        [`${prefix}_day`]: date.getDate().toString(),
      }));
    } else {
      setFormData((prev: any) => ({
        ...prev,
        [`${prefix}_year`]: "",
        [`${prefix}_month`]: "",
        [`${prefix}_day`]: "",
      }));
    }
  };

  const getDerivedDate = (prefix: 'birth' | 'death') => {
    const year = formData?.[`${prefix}_year`];
    const month = formData?.[`${prefix}_month`];
    const day = formData?.[`${prefix}_day`];
    if (year && month && day) {
        // Note: Months in JS Date are 0-indexed, but formData stores 1-indexed
        return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    }
    return undefined;
  };

  const [countryIso, setCountryIso] = useState("");
  const [stateIso, setStateIso] = useState("");

  const countries = Country.getAllCountries();
  const states = countryIso ? State.getStatesOfCountry(countryIso) : [];

  const handleCountryChange = (isoCode: string) => {
    const country = countries.find(c => c.isoCode === isoCode);
    setCountryIso(isoCode);
    setFormData((prev: any) => ({ ...prev, country: country?.name || "" }));
    // Reset state when country changes
    setStateIso("");
    setFormData((prev: any) => ({ ...prev, state: "", district: "" })); 
  };

  const handleStateChange = (isoCode: string) => {
    const state = states.find(s => s.isoCode === isoCode);
    setStateIso(isoCode);
    setFormData((prev: any) => ({ ...prev, state: state?.name || "" }));
  };


  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? 'Edit Family Member' : (
              relationType === 'root' ? 'Add Root Person' : (
                relationType === 'parent' ? `Add parent of ${basePersonName}` : (
                  relationType === 'child' ? `Add child of ${basePersonName}` : (
                    relationType === 'spouse' ? `Add spouse of ${basePersonName}` : 'Add Family Member'
                  )
                )
              )
            )}
          </DialogTitle>
        </DialogHeader>
        <div className="h-[500px] overflow-y-auto py-2 -mx-2 px-4 mt-4">
          <Accordion type="multiple" defaultValue={["basic"]} className="w-full space-y-3">
            {/* Basic Info Accordion Item */}
            <AccordionItem value="basic" className="border rounded-lg bg-card shadow-sm px-4">
              <AccordionTrigger className="text-base font-semibold">Basic Info</AccordionTrigger>
              <AccordionContent className="space-y-4 py-4 mt-0 px-1">
                <div className="flex justify-center pb-4">
                  <div 
                    className="relative group cursor-pointer"
                    onClick={() => document.getElementById('person-image-upload')?.click()}
                  >
                    <div className="w-24 h-24 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-gray-50 hover:bg-gray-100 transition-colors">
                      {imagePreview ? (
                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <div className="text-gray-400 flex flex-col items-center">
                          <Camera className="w-8 h-8 mb-1" />
                          <span className="text-[10px]">Photo</span>
                        </div>
                      )}
                    </div>
                    {imagePreview && (
                      <button 
                        onClick={removeImage}
                        className="absolute -top-1 -right-1 bg-destructive text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                    <div className="absolute inset-0 rounded-full bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="w-6 h-6 text-white" />
                    </div>
                    <input 
                      id="person-image-upload"
                      type="file"
                      className="hidden"
                      accept=".jpeg,.jpg,.png,.webp"
                      onChange={handleImageChange}
                    />
                  </div>
                </div>
                <p className="text-[10px] text-muted-foreground text-center -mt-4 mb-2">
                  Supported: JPEG, JPG, PNG, WEBP (Max 5MB)
                </p>
                {errors.image && <p className="text-xs text-red-500 text-center -mt-2">{errors.image}</p>}
  
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="given_name">Full Name <span className="text-red-500">*</span></Label>
                    <Input
                      id="given_name"
                      name="given_name"
                      value={formData?.given_name || ""}
                      onChange={handleInputChange}
                      placeholder="Enter full name"
                      className={errors.given_name ? "!border-red-500" : ""}
                    />
                    {errors.given_name && <p className="text-xs text-red-500">{errors.given_name}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender <span className="text-red-500">*</span></Label>
                    {fixedGender ? (
                       <Input
                         id="gender"
                         name="gender"
                         value={fixedGender}
                         disabled
                         className="capitalize"
                       />
                    ) : (
                    <Select
                      name="gender"
                      value={formData?.gender || ""}
                      onValueChange={(value) => handleSelectChange("gender", value)}
                    >
                      <SelectTrigger className={errors.gender ? "border-red-500" : ""}>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                    )}
                    {!fixedGender && errors.gender && <p className="text-xs text-red-500">{errors.gender}</p>}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Separator */}
            <div className="flex items-center w-full py-2">
              <div className="flex-grow border-t border-gray-300 dark:border-gray-700"></div>
              <span className="px-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">Additional Info</span>
              <div className="flex-grow border-t border-gray-300 dark:border-gray-700"></div>
            </div>

            {/* Personal Details Accordion Item */}
            <AccordionItem value="additional" className="border rounded-lg bg-card shadow-sm px-4">
              <AccordionTrigger className="text-base font-semibold">Personal Details</AccordionTrigger>
              <AccordionContent className="space-y-4 py-4 mt-0 px-1">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="occupation">Occupation</Label>
                    <Input
                      id="occupation"
                      name="occupation"
                      value={formData?.occupation || ""}
                      onChange={handleInputChange}
                      placeholder="Select or type occupation"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      type="number"
                      id="phone"
                      name="phone"
                      value={formData?.phone || ""}
                      onChange={handleInputChange}
                      placeholder="Phone Number"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      onKeyDown={(e) => {
                        if (["e", "E", "+", "-"].includes(e.key)) {
                          e.preventDefault();
                        }
                      }}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      name="email"
                      value={formData?.email || ""}
                      onChange={handleInputChange}
                      placeholder="Email Address"
                      className={errors.email ? "!border-red-500" : ""}
                    />
                    {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
                  </div>
                  {relationType === "spouse" && (
                    <div className="space-y-2">
                      <Label>Associate Children</Label>
    
                      <div className="border rounded-md p-3 max-h-48 overflow-y-auto space-y-2">
                        
                        {children && children?.length > 0 ? (
                          children.map((child) => (
                            <div
                              key={child.personKey}
                              className="flex items-center space-x-2"
                            >
                              <Checkbox
                                checked={formData?.childrenKeys?.includes(child.personKey)}
                                onCheckedChange={() =>
                                  toggleChildSelection(child.personKey)
                                }
                              />
                              <Label className="font-normal">
                                {child.given_name}
                              </Label>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-muted-foreground">
                            No children available to associate
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
  
            {/* Location Accordion Item */}
            <AccordionItem value="location" className="border rounded-lg bg-card shadow-sm px-4">
              <AccordionTrigger className="text-base font-semibold">Location</AccordionTrigger>
              <AccordionContent className="space-y-4 py-4 mt-0 px-1">
  
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                   <Select
                    name="country"
                    value={countryIso}
                    onValueChange={handleCountryChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent>
                      {countries.map((country) => (
                        <SelectItem key={country.isoCode} value={country.isoCode}>
                          {country.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                   <Select
                    name="state"
                    disabled={!countryIso}
                    value={stateIso}
                    onValueChange={handleStateChange}
                  >
                    <SelectTrigger>
                       <SelectValue placeholder={countryIso ? "Select state" : "Select country first"} />
                    </SelectTrigger>
                    <SelectContent>
                      {states.map((state) => (
                        <SelectItem key={state.isoCode} value={state.isoCode}>
                          {state.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                  <Label htmlFor="district">District</Label>
                  <Input
                    id="district"
                    name="district"
                    value={formData?.district || ""}
                    onChange={handleInputChange}
                    placeholder="Enter district"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="village_city">Village/City</Label>
                  <Input
                    id="village_city"
                    name="village_city"
                    value={formData?.village_city || ""}
                    onChange={handleInputChange}
                    placeholder="Enter village or city"
                  />
                </div>
               
              </div>
             
              <div className="space-y-2">
                <Label htmlFor="pin_code">PIN Code</Label>
                <Input
                  type="number"
                  id="pin_code"
                  name="pin_code"
                  value={formData?.pin_code || ""}
                  onChange={handleInputChange}
                  placeholder="Enter PIN code"
                  onKeyDown={(e) => {
                      if (["e", "E", "+", "-"].includes(e.key)) {
                        e.preventDefault();
                      }
                  }}
                />
              </div>
              </AccordionContent>
            </AccordionItem>
  
            {/* Dates & Status Accordion Item */}
            <AccordionItem value="dates" className="border rounded-lg bg-card shadow-sm px-4">
              <AccordionTrigger className="text-base font-semibold">Dates & Status</AccordionTrigger>
              <AccordionContent className="space-y-4 py-4 mt-0 px-1">
              <div className="grid grid-cols-2 gap-6">
                {/* Column 1: Birth Details */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Birth Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !getDerivedDate('birth') && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {getDerivedDate('birth') ? (
                            format(getDerivedDate('birth')!, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={getDerivedDate('birth')}
                          onSelect={(date) => handleDateChange(date, 'birth')}
                          disabled={(date) => {
                            const deathDate = getDerivedDate('death');
                            return date > new Date() || (deathDate ? date > deathDate : false);
                          }}
                          initialFocus
                          captionLayout="dropdown-buttons"
                          fromYear={1700}
                          toYear={new Date().getFullYear()}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="birth_is_estimated"
                      name="birth_is_estimated"
                      checked={formData?.birth_is_estimated || false}
                      onCheckedChange={(checked) =>
                        setFormData((prev: any) => ({ ...prev, birth_is_estimated: !!checked }))
                      }
                    />
                    <Label htmlFor="birth_is_estimated">Birth date is estimated</Label>
                  </div>
                </div>
  
                {/* Column 2: Status & Death Details */}
                <div className="space-y-4">
                    {!formData?.is_alive && (
                    <div className="space-y-2">
                      <Label>Death Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !getDerivedDate('death') && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {getDerivedDate('death') ? (
                              format(getDerivedDate('death')!, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={getDerivedDate('death')}
                            onSelect={(date) => handleDateChange(date, 'death')}
                            disabled={(date) => {
                              const birthDate = getDerivedDate('birth');
                              return date > new Date() || (birthDate ? date < birthDate : false);
                            }}
                            initialFocus
                            captionLayout="dropdown-buttons"
                            fromYear={1700}
                            toYear={new Date().getFullYear()}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  )}
                  {/* <div className="space-y-2"> */}
                    {/* <Label>Status</Label> */}
                    <div className="flex items-center space-x-2 h-10">
                      <Checkbox
                        id="is_alive"
                        name="is_alive"
                        checked={formData?.is_alive || false}
                        onCheckedChange={(checked) =>
                          setFormData((prev: any) => ({ ...prev, is_alive: !!checked }))
                        }
                      />
                      <Label htmlFor="is_alive">Is Alive</Label>
                    </div>
                  {/* </div> */}
  
                
                </div>
              </div>
              </AccordionContent>
            </AccordionItem>
  
            {/* Marriage Info Accordion Item */}
            {(relationType === 'spouse' || (isEditMode && spouses && spouses.length > 0)) && (
              <AccordionItem value="marriage" className="border rounded-lg bg-card shadow-sm px-4">
                <AccordionTrigger className="text-base font-semibold">Marriage Info</AccordionTrigger>
                <AccordionContent className="space-y-6 py-4 mt-0 px-1">
                  {isEditMode && spouses && spouses.length > 0 && (
                  <div className="space-y-2 border-b pb-4">
                    <Label>Select Spouse to Edit Marriage Details</Label>
                    <Select
                      onValueChange={(spouseKey) => {
                        const spouse = spouses.find(s => s.personKey === spouseKey);
                        if (spouse) {
                          setFormData((prev: any) => ({
                            ...prev,
                            spouseKey: spouse.personKey, // Identify which union we're editing
                            partnerStartDate: spouse.partnerStartDate || "",
                            partnerEndDate: spouse.partnerEndDate || "",
                            marriage_place_city: spouse.marriage_place_city || "",
                            marriage_place_state: spouse.marriage_place_state || "",
                            marriage_place_country: spouse.marriage_place_country || "",
                            divorce_place_city: spouse.divorce_place_city || "",
                            divorce_place_state: spouse.divorce_place_state || "",
                            divorce_place_country: spouse.divorce_place_country || ""
                          }));
                        }
                      }}
                      defaultValue={spouses.length === 1 ? spouses[0].personKey : undefined}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a spouse" />
                      </SelectTrigger>
                      <SelectContent>
                        {spouses.map((s) => (
                          <SelectItem key={s.personKey} value={s.personKey}>
                            {s.given_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Marriage Section */}
                <div className="space-y-4 border-b pb-4">
                  <h4 className="text-sm font-bold text-primary">Marriage Details</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Marriage Date</Label>
                      <Input
                        type="date"
                        name="partnerStartDate"
                        value={formData?.partnerStartDate || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold">City</Label>
                      <Input
                        name="marriage_place_city"
                        value={formData?.marriage_place_city || ""}
                        onChange={handleInputChange}
                        placeholder="City"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold">State</Label>
                      <Input
                        name="marriage_place_state"
                        value={formData?.marriage_place_state || ""}
                        onChange={handleInputChange}
                        placeholder="State"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold">Country</Label>
                      <Input
                        name="marriage_place_country"
                        value={formData?.marriage_place_country || ""}
                        onChange={handleInputChange}
                        placeholder="Country"
                      />
                    </div>
                  </div>
                </div>

                {/* Divorce Section */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-red-600">Divorce Details</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Divorce Date</Label>
                      <Input
                        type="date"
                        name="partnerEndDate"
                        value={formData?.partnerEndDate || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold">City</Label>
                      <Input
                        name="divorce_place_city"
                        value={formData?.divorce_place_city || ""}
                        onChange={handleInputChange}
                        placeholder="City"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold">State</Label>
                      <Input
                        name="divorce_place_state"
                        value={formData?.divorce_place_state || ""}
                        onChange={handleInputChange}
                        placeholder="State"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold">Country</Label>
                      <Input
                        name="divorce_place_country"
                        value={formData?.divorce_place_country || ""}
                        onChange={handleInputChange}
                        placeholder="Country"
                      />
                    </div>
                  </div>
                </div>
                </AccordionContent>
              </AccordionItem>
            )}
  
            {/* Culture & Rituals Accordion Item */}
            <AccordionItem value="culture" className="border rounded-lg bg-card shadow-sm px-4">
              <AccordionTrigger className="text-base font-semibold">Culture & Rituals</AccordionTrigger>
              <AccordionContent className="space-y-4 py-4 mt-0 px-1">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="gotra">Gotra</Label>
                  <Input
                    id="gotra"
                    name="gotra"
                    value={formData?.gotra || ""}
                    onChange={handleInputChange}
                    placeholder="Enter gotra"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="caste">Caste</Label>
                  <Input
                    id="caste"
                    name="caste"
                    value={formData?.caste || ""}
                    onChange={handleInputChange}
                    placeholder="Enter caste"
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2 pt-2">
                <Checkbox
                  id="connected_to_family_rituals"
                  name="connected_to_family_rituals"
                  checked={formData?.connected_to_family_rituals || false}
                  onCheckedChange={(checked) =>
                    setFormData((prev: any) => ({ ...prev, connected_to_family_rituals: !!checked }))
                  }
                />
                <Label htmlFor="connected_to_family_rituals">Connected to Family Rituals</Label>
              </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
        <div className="flex justify-end items-center pt-4 mt-2">
          <div className="flex space-x-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              className="bg-gradient-to-r from-primary to-accent min-w-[120px]"
              disabled={isUploading}
            >
              {isUploading ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              {isEditMode ? 'Update' : 'Save'}
            </Button>
          </div>
        </div>
      </DialogContent>
      {cropModalOpen && tempImageUrl && ReactDOM.createPortal(
        <div 
          className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center pointer-events-auto"
          onClick={(e) => { e.stopPropagation(); e.preventDefault(); }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div 
            className="bg-white rounded-xl shadow-xl p-6 max-w-lg w-full relative"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="absolute top-2 right-2 text-muted-foreground hover:text-foreground"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); setCropModalOpen(false); }}
              aria-label="Cancel"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="mb-4 font-semibold text-lg">Crop your photo</div>
            <div 
               className="relative w-full h-80 bg-muted rounded-lg overflow-hidden"
               onPointerDown={(e) => e.stopPropagation()}
            >
              <Cropper
                image={tempImageUrl}
                crop={crop}
                zoom={zoom}
                rotation={rotation}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onRotationChange={setRotation}
                onCropComplete={(_, croppedPixels) => setCroppedAreaPixels(croppedPixels)}
                minZoom={0.5}
                maxZoom={4}
              />
            </div>
            <div className="flex items-center gap-3 mt-4">
              <Button type="button" size="icon" variant="outline" onClick={(e) => { e.preventDefault(); setZoom(z => Math.max(0.5, z - 0.1))}}><ZoomOut className="w-4 h-4" /></Button>
              <input type="range" min={0.5} max={4} step={0.01} value={zoom} onChange={e => setZoom(Number(e.target.value))} className="flex-1" onPointerDown={(e) => e.stopPropagation()}/>
              <Button type="button" size="icon" variant="outline" onClick={(e) => { e.preventDefault(); setZoom(z => Math.min(4, z + 0.1))}}><ZoomIn className="w-4 h-4" /></Button>
              <Button type="button" size="icon" variant="outline" onClick={(e) => { e.preventDefault(); setRotation(r => r - 90)}}><RotateCcw className="w-4 h-4" /></Button>
              <Button type="button" size="icon" variant="outline" onClick={(e) => { e.preventDefault(); setRotation(r => r + 90)}}><RotateCw className="w-4 h-4" /></Button>
              <Button type="button" size="icon" variant="outline" onClick={(e) => { e.preventDefault(); setZoom(1); setRotation(0); setCrop({ x: 0, y: 0 }); }}><RefreshCw className="w-4 h-4" /></Button>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button type="button" variant="ghost" onClick={(e) => { e.preventDefault(); setCropModalOpen(false); }}>Cancel</Button>
              <Button type="button" onClick={(e) => { e.preventDefault(); handleCropSave(); }} className="bg-primary text-primary-foreground">Save photo</Button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </Dialog>
  );
};




// import { useState } from "react";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Label } from "@/components/ui/label";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { Checkbox } from "@/components/ui/checkbox";
// interface AddFamilyMemberDialogProps {
//   isOpen: boolean;
//   onClose: () => void;
//   onSubmit: (data: any) => void;
//   relationType: 'parent' | 'spouse' | 'child' | null;
//   id?: string;
// }

// export const AddFamilyMemberDialog = ({
//   isOpen,
//   onClose,
//   onSubmit,
//   relationType,
// }: AddFamilyMemberDialogProps) => {
//   const initialFormData = {
//   given_name: "",
//   gender: "",
//   occupation: "",
//   phone: "",
//   email: "",
//   unique_id: "",

//   village_city: "",
//   district: "",
//   state: "",
//   country: "",
//   pin_code: "",

//   birth_year: "",
//   birth_month: "",
//   birth_day: "",
//   birth_is_estimated: false,
//   is_alive: true,
//   death_year: "",
//   death_month: "",
//   death_day: "",

//   gotra: "",
//   caste: "",
//   connected_to_family_rituals: false,
// };
//   const [formData, setFormData] = useState(initialFormData);

//   const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value, type, checked } = e.target;
//     setFormData((prev) => ({
//       ...prev,
//       [name]: type === "checkbox" ? checked : value,
//     }));
//   };

//   const handleSelectChange = (name: string, value: string) => {
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     try {
//       await onSubmit(formData); 
//       setFormData(initialFormData);
//       onClose(); 
//     } catch (error) {
//       console.error("Submit failed", error);
//     } finally {
//     }
//   };

//   return (
//     <Dialog open={isOpen} onOpenChange={onClose}>
//       <DialogContent className="sm:max-w-[700px]">
//         <DialogHeader>
//           <DialogTitle>Add Parent of Bhagirath Sharma</DialogTitle>
//         </DialogHeader>
//         <Tabs defaultValue="basic" className="mt-4">
//           <TabsList className="grid w-full grid-cols-4">
//             <TabsTrigger value="basic">Basic Info</TabsTrigger>
//             <TabsTrigger value="location">Location</TabsTrigger>
//             <TabsTrigger value="dates">Dates & Status</TabsTrigger>
//             <TabsTrigger value="culture">Culture & Rituals</TabsTrigger>
//           </TabsList>

//           {/* Basic Info Tab */}
//           <TabsContent value="basic" className="space-y-4 py-4">
//             <div className="grid grid-cols-2 gap-4">
//               <div className="space-y-2">
//                 <Label htmlFor="given_name">Full Name</Label>
//                 <Input
//                   id="given_name"
//                   name="given_name"
//                   value={formData.given_name}
//                   onChange={handleInputChange}
//                   placeholder="Enter full name"
//                 />
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="gender">Gender</Label>
//                 <Select
//                   name="gender"
//                   value={formData.gender}
//                   onValueChange={(value) => handleSelectChange("gender", value)}
//                 >
//                   <SelectTrigger>
//                     <SelectValue placeholder="Select gender" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="male">Male</SelectItem>
//                     <SelectItem value="female">Female</SelectItem>
//                     <SelectItem value="other">Other</SelectItem>
//                   </SelectContent>
//                 </Select>
//               </div>
//             </div>
//             <div className="grid grid-cols-2 gap-4">
//               <div className="space-y-2">
//                 <Label htmlFor="occupation">Occupation</Label>
//                 <Input
//                   id="occupation"
//                   name="occupation"
//                   value={formData.occupation}
//                   onChange={handleInputChange}
//                   placeholder="Select or type occupation"
//                 />
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="phone">Phone Number</Label>
//                 <Input
//                   id="phone"
//                   name="phone"
//                   value={formData.phone}
//                   onChange={handleInputChange}
//                   placeholder="Optional - for modern tracing"
//                 />
//               </div>
//             </div>
//             <div className="grid grid-cols-2 gap-4">
//               <div className="space-y-2">
//                 <Label htmlFor="email">Email Address</Label>
//                 <Input
//                   id="email"
//                   name="email"
//                   value={formData.email}
//                   onChange={handleInputChange}
//                   placeholder="Optional - for communication"
//                 />
//               </div>
             
//             </div>
//           </TabsContent>

//           {/* Location Tab */}
//           <TabsContent value="location" className="space-y-4 py-4">
//             <div className="grid grid-cols-2 gap-4">
//               <div className="space-y-2">
//                 <Label htmlFor="village_city">Village/City</Label>
//                 <Input
//                   id="village_city"
//                   name="village_city"
//                   value={formData.village_city}
//                   onChange={handleInputChange}
//                   placeholder="Enter village or city"
//                 />
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="district">District</Label>
//                 <Input
//                   id="district"
//                   name="district"
//                   value={formData.district}
//                   onChange={handleInputChange}
//                   placeholder="Enter district"
//                 />
//               </div>
//             </div>
//             <div className="grid grid-cols-2 gap-4">
//               <div className="space-y-2">
//                 <Label htmlFor="state">State</Label>
//                 <Input
//                   id="state"
//                   name="state"
//                   value={formData.state}
//                   onChange={handleInputChange}
//                   placeholder="Enter state"
//                 />
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="country">Country</Label>
//                 <Input
//                   id="country"
//                   name="country"
//                   value={formData.country}
//                   onChange={handleInputChange}
//                   placeholder="Enter country"
//                 />
//               </div>
//             </div>
//             <div className="space-y-2">
//               <Label htmlFor="pin_code">PIN Code</Label>
//               <Input
//                 id="pin_code"
//                 name="pin_code"
//                 value={formData.pin_code}
//                 onChange={handleInputChange}
//                 placeholder="Enter PIN code"
//               />
//             </div>
//           </TabsContent>

//           {/* Dates & Status Tab */}
//           <TabsContent value="dates" className="space-y-4 py-4">
//             <div className="grid grid-cols-3 gap-4">
//               <div className="space-y-2">
//                 <Label htmlFor="birth_year">Birth Year</Label>
//                 <Input
//                   id="birth_year"
//                   name="birth_year"
//                   value={formData.birth_year}
//                   onChange={handleInputChange}
//                   placeholder="YYYY"
//                 />
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="birth_month">Birth Month</Label>
//                 <Input
//                   id="birth_month"
//                   name="birth_month"
//                   value={formData.birth_month}
//                   onChange={handleInputChange}
//                   placeholder="MM"
//                 />
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="birth_day">Birth Day</Label>
//                 <Input
//                   id="birth_day"
//                   name="birth_day"
//                   value={formData.birth_day}
//                   onChange={handleInputChange}
//                   placeholder="DD"
//                 />
//               </div>
//             </div>
//             <div className="flex items-center space-x-2">
//               <Checkbox
//                 id="birth_is_estimated"
//                 name="birth_is_estimated"
//                 checked={formData.birth_is_estimated}
//                 onCheckedChange={(checked) =>
//                   setFormData((prev) => ({ ...prev, birth_is_estimated: !!checked }))
//                 }
//               />
//               <Label htmlFor="birth_is_estimated">Birth date is estimated</Label>
//             </div>
//             <div className="flex items-center space-x-2">
//               <Checkbox
//                 id="is_alive"
//                 name="is_alive"
//                 checked={formData.is_alive}
//                 onCheckedChange={(checked) =>
//                   setFormData((prev) => ({ ...prev, is_alive: !!checked }))
//                 }
//               />
//               <Label htmlFor="is_alive">Is Alive</Label>
//             </div>
//             {!formData.is_alive && (
//               <div className="grid grid-cols-3 gap-4">
//                 <div className="space-y-2">
//                   <Label htmlFor="death_year">Death Year</Label>
//                   <Input
//                     id="death_year"
//                     name="death_year"
//                     value={formData.death_year}
//                     onChange={handleInputChange}
//                     placeholder="YYYY"
//                   />
//                 </div>
//                 <div className="space-y-2">
//                   <Label htmlFor="death_month">Death Month</Label>
//                   <Input
//                     id="death_month"
//                     name="death_month"
//                     value={formData.death_month}
//                     onChange={handleInputChange}
//                     placeholder="MM"
//                   />
//                 </div>
//                 <div className="space-y-2">
//                   <Label htmlFor="death_day">Death Day</Label>
//                   <Input
//                     id="death_day"
//                     name="death_day"
//                     value={formData.death_day}
//                     onChange={handleInputChange}
//                     placeholder="DD"
//                   />
//                 </div>
//               </div>
//             )}
//           </TabsContent>

//           {/* Culture & Rituals Tab */}
//           <TabsContent value="culture" className="space-y-4 py-4">
//             <div className="grid grid-cols-2 gap-4">
//               <div className="space-y-2">
//                 <Label htmlFor="gotra">Gotra</Label>
//                 <Input
//                   id="gotra"
//                   name="gotra"
//                   value={formData.gotra}
//                   onChange={handleInputChange}
//                   placeholder="Enter gotra"
//                 />
//               </div>
//               <div className="space-y-2">
//                 <Label htmlFor="caste">Caste</Label>
//                 <Input
//                   id="caste"
//                   name="caste"
//                   value={formData.caste}
//                   onChange={handleInputChange}
//                   placeholder="Enter caste"
//                 />
//               </div>
//             </div>
           
//           </TabsContent>
//         </Tabs>
//         <div className="flex justify-end space-x-2 pt-4">
//           <Button type="button" variant="outline" onClick={onClose}>
//             Cancel
//           </Button>
//           <Button
//             type="submit"
//             onClick={handleSubmit}
//             className="bg-gradient-to-r from-primary to-accent"
//           >
//             Save Family Member
//           </Button>
//         </div>
//       </DialogContent>
//     </Dialog>
//   );
// };
