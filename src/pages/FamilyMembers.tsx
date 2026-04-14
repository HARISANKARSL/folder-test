import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, Users, Plus, Edit, Trash2, Phone, Mail, MapPin, Calendar, User, X, Heart } from "lucide-react";
import { toast } from "sonner";

interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  dateOfBirth: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  address: string;
  bloodGroup: string;
  occupation: string;
  image: string;
  isAlive: boolean;
}

const FamilyMembers = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRelation, setFilterRelation] = useState("all");
  const [filterGender, setFilterGender] = useState("all");
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  // Sample family members data
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([
    {
      id: "1",
      name: "Rajesh Sharma",
      relation: "Father",
      dateOfBirth: "1965-05-15",
      age: 58,
      gender: "Male",
      phone: "+91 98765 43210",
      email: "rajesh.sharma@example.com",
      address: "123 Main Street, Varanasi, UP",
      bloodGroup: "O+",
      occupation: "Businessman",
      image: "",
      isAlive: true
    },
    {
      id: "2",
      name: "Sunita Sharma",
      relation: "Mother",
      dateOfBirth: "1968-08-22",
      age: 55,
      gender: "Female",
      phone: "+91 98765 43211",
      email: "sunita.sharma@example.com",
      address: "123 Main Street, Varanasi, UP",
      bloodGroup: "A+",
      occupation: "Homemaker",
      image: "",
      isAlive: true
    },
    {
      id: "3",
      name: "Priya Sharma",
      relation: "Sister",
      dateOfBirth: "1995-03-10",
      age: 28,
      gender: "Female",
      phone: "+91 98765 43212",
      email: "priya.sharma@example.com",
      address: "456 Park Avenue, Delhi",
      bloodGroup: "B+",
      occupation: "Software Engineer",
      image: "",
      isAlive: true
    },
    {
      id: "4",
      name: "Ramesh Sharma",
      relation: "Grandfather",
      dateOfBirth: "1935-01-20",
      age: 88,
      gender: "Male",
      phone: "+91 98765 43213",
      email: "ramesh.sharma@example.com",
      address: "123 Main Street, Varanasi, UP",
      bloodGroup: "O+",
      occupation: "Retired Teacher",
      image: "",
      isAlive: false
    },
    {
      id: "5",
      name: "Kavita Sharma",
      relation: "Grandmother",
      dateOfBirth: "1938-12-05",
      age: 84,
      gender: "Female",
      phone: "+91 98765 43214",
      email: "kavita.sharma@example.com",
      address: "123 Main Street, Varanasi, UP",
      bloodGroup: "A+",
      occupation: "Homemaker",
      image: "",
      isAlive: false
    },
    {
      id: "6",
      name: "Amit Sharma",
      relation: "Brother",
      dateOfBirth: "1998-11-15",
      age: 25,
      gender: "Male",
      phone: "+91 98765 43215",
      email: "amit.sharma@example.com",
      address: "789 College Road, Mumbai",
      bloodGroup: "B+",
      occupation: "Doctor",
      image: "",
      isAlive: true
    }
  ]);

  const handleViewDetails = (member: FamilyMember) => {
    setSelectedMember(member);
    setIsViewModalOpen(true);
  };

  const handleEdit = (member: FamilyMember) => {
    toast.info(`Editing ${member.name}...`);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove ${name} from your family tree?`)) {
      setFamilyMembers(familyMembers.filter(member => member.id !== id));
      toast.success(`${name} removed from family members`);
    }
  };

  const handleAddMember = () => {
    toast.info("Opening add family member form...");
  };

  const filteredMembers = familyMembers.filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         member.relation.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRelation = filterRelation === "all" || member.relation === filterRelation;
    const matchesGender = filterGender === "all" || member.gender === filterGender;

    return matchesSearch && matchesRelation && matchesGender;
  });

  const getRelationColor = (relation: string) => {
    const colors: Record<string, string> = {
      "Father": "bg-blue-100 text-blue-700",
      "Mother": "bg-pink-100 text-pink-700",
      "Brother": "bg-green-100 text-green-700",
      "Sister": "bg-purple-100 text-purple-700",
      "Grandfather": "bg-orange-100 text-orange-700",
      "Grandmother": "bg-red-100 text-red-700",
      "Son": "bg-cyan-100 text-cyan-700",
      "Daughter": "bg-yellow-100 text-yellow-700"
    };
    return colors[relation] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">My Family Members</h1>
            <p className="text-muted-foreground">
              Manage and view your family tree members
            </p>
          </div>
          <Button onClick={handleAddMember} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Member
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Members</p>
                  <p className="text-2xl font-bold">{familyMembers.length}</p>
                </div>
                <Users className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Living Members</p>
                  <p className="text-2xl font-bold">{familyMembers.filter(m => m.isAlive).length}</p>
                </div>
                <Heart className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Generations</p>
                  <p className="text-2xl font-bold">3</p>
                </div>
                <Users className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Average Age</p>
                  <p className="text-2xl font-bold">
                    {Math.round(familyMembers.reduce((acc, m) => acc + m.age, 0) / familyMembers.length)}
                  </p>
                </div>
                <Calendar className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Search */}
              <div className="md:col-span-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name or relation..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Relation Filter */}
              <Select value={filterRelation} onValueChange={setFilterRelation}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by Relation" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Relations</SelectItem>
                  <SelectItem value="Father">Father</SelectItem>
                  <SelectItem value="Mother">Mother</SelectItem>
                  <SelectItem value="Brother">Brother</SelectItem>
                  <SelectItem value="Sister">Sister</SelectItem>
                  <SelectItem value="Grandfather">Grandfather</SelectItem>
                  <SelectItem value="Grandmother">Grandmother</SelectItem>
                </SelectContent>
              </Select>

              {/* Gender Filter */}
              <Select value={filterGender} onValueChange={setFilterGender}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by Gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Genders</SelectItem>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Active Filters */}
            {(searchQuery || filterRelation !== "all" || filterGender !== "all") && (
              <div className="flex items-center gap-2 mt-4">
                <span className="text-sm text-muted-foreground">Active filters:</span>
                {searchQuery && (
                  <Badge variant="secondary" className="gap-1">
                    Search: {searchQuery}
                    <X className="h-3 w-3 cursor-pointer" onClick={() => setSearchQuery("")} />
                  </Badge>
                )}
                {filterRelation !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    {filterRelation}
                    <X className="h-3 w-3 cursor-pointer" onClick={() => setFilterRelation("all")} />
                  </Badge>
                )}
                {filterGender !== "all" && (
                  <Badge variant="secondary" className="gap-1">
                    {filterGender}
                    <X className="h-3 w-3 cursor-pointer" onClick={() => setFilterGender("all")} />
                  </Badge>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results Count */}
        <div className="mb-4">
          <p className="text-sm text-muted-foreground">
            Showing {filteredMembers.length} of {familyMembers.length} family members
          </p>
        </div>

        {/* Family Members Grid */}
        {filteredMembers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMembers.map((member) => (
              <Card key={member.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-0">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        <User className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{member.name}</h3>
                        <Badge className={`${getRelationColor(member.relation)} mt-1`}>
                          {member.relation}
                        </Badge>
                      </div>
                    </div>
                    {!member.isAlive && (
                      <Badge variant="secondary" className="text-xs">Deceased</Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-3">
                  {/* Basic Info */}
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Age:</span>
                      <span className="font-medium ml-2">{member.age} years</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Gender:</span>
                      <span className="font-medium ml-2">{member.gender}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Blood:</span>
                      <span className="font-medium ml-2">{member.bloodGroup}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-muted-foreground">Occupation:</span>
                      <span className="font-medium ml-2">{member.occupation}</span>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="space-y-1 pt-2 border-t">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="h-3 w-3" />
                      <span>{member.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="h-3 w-3" />
                      <span className="truncate">{member.email}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleViewDetails(member)}
                    >
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(member)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(member.id, member.name)}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold text-lg mb-2">No family members found</h3>
              <p className="text-muted-foreground mb-4">
                Try adjusting your search or filters
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setFilterRelation("all");
                  setFilterGender("all");
                }}
              >
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        )}

        {/* View Details Modal */}
        <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Family Member Details</DialogTitle>
            </DialogHeader>
            {selectedMember && (
              <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
                    <User className="h-10 w-10 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold">{selectedMember.name}</h3>
                    <Badge className={`${getRelationColor(selectedMember.relation)} mt-1`}>
                      {selectedMember.relation}
                    </Badge>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Date of Birth</label>
                    <p className="mt-1">{selectedMember.dateOfBirth}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Age</label>
                    <p className="mt-1">{selectedMember.age} years</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Gender</label>
                    <p className="mt-1">{selectedMember.gender}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Blood Group</label>
                    <p className="mt-1">{selectedMember.bloodGroup}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">Occupation</label>
                    <p className="mt-1">{selectedMember.occupation}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">Phone</label>
                    <p className="mt-1">{selectedMember.phone}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">Email</label>
                    <p className="mt-1">{selectedMember.email}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">Address</label>
                    <p className="mt-1">{selectedMember.address}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">Status</label>
                    <p className="mt-1">
                      {selectedMember.isAlive ? (
                        <Badge variant="default" className="bg-green-500">Living</Badge>
                      ) : (
                        <Badge variant="secondary">Deceased</Badge>
                      )}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-4 border-t">
                  <Button variant="outline" className="flex-1" onClick={() => handleEdit(selectedMember)}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Details
                  </Button>
                  <Button variant="default" className="flex-1" onClick={() => setIsViewModalOpen(false)}>
                    Close
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default FamilyMembers;
