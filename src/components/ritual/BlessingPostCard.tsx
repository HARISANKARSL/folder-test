import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Heart } from "lucide-react";

interface BlessingPost {
  id: number;
  user: string;
  ancestorName: string;
  message: string;
  timeAgo: string;
  likes: number;
  photo: string | null;
  religion?: string;
}

interface BlessingPostCardProps {
  post: BlessingPost;
  onLike: (postId: number) => void;
  onPhotoClick?: (photo: string | null) => void;
  className?: string;
}

export const BlessingPostCard: React.FC<BlessingPostCardProps> = ({
  post,
  onLike,
  onPhotoClick,
  className = ""
}) => {
  return (
    <Card className={`hover:shadow-md transition-shadow ${className}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {/* Flickering Diya Icon */}
          <div className="text-2xl animate-pulse hover:scale-110 transition-transform cursor-pointer">
            🔥
          </div>

          <div className="flex-1">
            {/* Title */}
            <h4 className="font-semibold text-cultural mb-1">
              Lighting a diya for {post.ancestorName}
            </h4>

            {/* Message */}
            <p className="text-sm text-muted-foreground mb-2">
              "{post.message}" — <span className="font-medium">{post.user}</span>
            </p>

            {/* Time and Actions */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{post.timeAgo}</span>
              <button
                onClick={() => onLike(post.id)}
                className="flex items-center gap-1 text-xs text-cultural hover:text-cultural/80 transition-colors"
              >
                <Heart className="h-3 w-3 hover:scale-110 transition-transform" />
                ❤️ {post.likes}
              </button>
            </div>
          </div>

          {/* Photo Thumbnail */}
          {post.photo && (
            <img
              src={post.photo}
              alt={`Memory of ${post.ancestorName}`}
              className="w-16 h-16 rounded-lg object-cover cursor-pointer hover:scale-105 transition-transform"
              onClick={() => onPhotoClick?.(post.photo)}
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
};
