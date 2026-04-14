import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";

const FamilyTreeBreadcrumb = () => {
  const breadcrumbPath = ["Shyamlal", "Harprasad", "Badrinath"];

  return (
    <div className="flex items-center justify-between mt-4 flex-wrap gap-2 pt-2 border-t" style={{ borderColor: 'hsl(var(--card-border))' }}>
      <div className="flex items-center gap-2 text-xs metadata-text">
        <span>Last Viewed:</span>
        {breadcrumbPath.map((name, index) => (
          <div key={index} className="flex items-center">
            <span className="badge">{name}</span>
            {index < breadcrumbPath.length - 1 && (
              <ChevronRight className="h-3 w-3 mx-1" />
            )}
          </div>
        ))}
      </div>
      <button className="btn-outline-orange">
        Continue
      </button>
    </div>
  );
};

export default FamilyTreeBreadcrumb;