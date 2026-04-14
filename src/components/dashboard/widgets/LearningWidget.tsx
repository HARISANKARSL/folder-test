import { BookOpen, Award, Users, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getLearningData, getReligionFromStorage } from "@/utils/religionData";
import { PermissionGate } from "@/components/common/PermissionGate";
import { FEATURES } from "@/config/permissionConfig";

const LearningWidget = () => {
  const religion = getReligionFromStorage();
  const learningData = getLearningData(religion);
  const {
    courses = [],
    certificatesEarned = 0,
    certificateNames = [],
  } = learningData || {};

  return (
    <PermissionGate featureCode={FEATURES.DASHBOARD_VIEW} action="read">
    <Card className="opacity-60 relative rounded-3xl border-2">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* <div className="w-10 h-10 spiritual-gradient rounded-lg flex items-center justify-center">
              <BookOpen className="h-5 w-5 text-primary-foreground" />
            </div> */}
            <CardTitle className="text-primary">Learning Progress</CardTitle>
          </div>
          <Badge variant="secondary" className="bg-orange-100 text-orange-700 hover:bg-orange-100">
            Coming Soon
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pointer-events-none">
        <div className="space-y-3">
          {courses.map((course, index) => (
            <div key={index} className="group p-3 rounded-lg border border-border/50 hover:border-primary/30 transition-all duration-200 hover:bg-primary/5">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-foreground text-sm group-hover:text-primary transition-colors">
                  {course.title}
                </h4>
                <span className="text-xs text-muted-foreground">{course.progress}%</span>
              </div>

              <div className="w-full bg-secondary rounded-full h-2 mb-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${course.color}`}
                  style={{ width: `${course.progress}%` }}
                />
              </div>

              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="sm" className="h-6 text-xs px-2">
                  <Play className="h-3 w-3 mr-1" />
                  Resume
                </Button>
                <Button variant="ghost" size="sm" className="h-6 text-xs px-2">
                  <Users className="h-3 w-3 mr-1" />
                  Discussion
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center p-3 bg-secondary/30 rounded-lg">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Award className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">{certificatesEarned} Certificates Earned</span>
          </div>
          <p className="text-xs text-muted-foreground">{certificateNames}</p>
        </div>

        <Button variant="default" size="sm" className="w-full">
          Browse All Courses
        </Button>
      </CardContent>
    </Card>
    </PermissionGate>
  );
};

export default LearningWidget;