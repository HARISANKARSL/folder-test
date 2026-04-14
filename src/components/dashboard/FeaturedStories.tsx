import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Share2, BookOpen } from "lucide-react";

const FeaturedStories = () => {
  const stories = [
    {
      id: 1,
      title: "The Ancient Ritual of Tripindi",
      author: "Pandit Rajendra Sharma",
      image: "https://images.unsplash.com/photo-1466442929976-97f336a657be?w=400&h=250&fit=crop",
      excerpt: "Discover the profound significance of the Tripindi ritual and its role in ancestral worship...",
      tags: ["Ritual", "Heritage", "Ancestors"],
      likes: 124,
      reading_time: "5 min read"
    },
    {
      id: 2,
      title: "Preserving Family Traditions in Modern Times",
      author: "Dr. Meera Patel",
      image: "https://images.unsplash.com/photo-1721322800607-8c38375eef04?w=400&h=250&fit=crop",
      excerpt: "How families today are keeping their cultural heritage alive through digital preservation...",
      tags: ["Culture", "Family", "Tradition"],
      likes: 89,
      reading_time: "7 min read"
    },
    {
      id: 3,
      title: "The Sacred Connection: Understanding Gotra",
      author: "Acharya Vishnu Das",
      image: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&h=250&fit=crop",
      excerpt: "Explore the deep meaning behind Gotra system and its importance in Hindu genealogy...",
      tags: ["Gotra", "Lineage", "Spirituality"],
      likes: 156,
      reading_time: "6 min read"
    }
  ];

  return (
    <section className="mb-12 relative">
      {/* Decorative background pattern */}
      <div className="absolute inset-0 opacity-5 bg-gradient-secondary rounded-xl"></div>
      
      <div className="relative z-10 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">Featured Stories</h2>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              📝 Share Your Ritual
            </Button>
            <Button variant="outline" size="sm">
              View All Stories
            </Button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stories.map((story, index) => (
          <Card 
            key={story.id} 
            className="overflow-hidden hover:shadow-medium transition-all duration-300 transform hover:scale-105 group animate-fade-in-scale"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="relative">
              <img 
                src={story.image} 
                alt={story.title}
                className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
              <div className="absolute bottom-3 left-3 right-3">
                <div className="flex flex-wrap gap-1 mb-2">
                  {story.tags.map((tag) => (
                    <span 
                      key={tag}
                      className="px-2 py-1 bg-primary/80 text-primary-foreground text-xs rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="p-4">
              <h3 className="font-semibold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                {story.title}
              </h3>
              <p className="text-sm text-muted-foreground mb-3 line-clamp-3">
                {story.excerpt}
              </p>
              
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                <span>By {story.author}</span>
                <span>{story.reading_time}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <button className="flex items-center space-x-1 text-muted-foreground hover:text-primary transition-colors">
                    <Heart className="w-4 h-4" />
                    <span className="text-xs">{story.likes}</span>
                  </button>
                  <button className="flex items-center space-x-1 text-muted-foreground hover:text-primary transition-colors">
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
                <Button variant="ghost" size="sm">
                  <BookOpen className="w-4 h-4 mr-1" />
                  Read
                </Button>
              </div>
            </div>
          </Card>
        ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedStories;