import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Phone, 
  Globe, 
  MapPin, 
  Star, 
  Search, 
  Filter,
  Heart,
  Scale,
  Users,
  Building,
  HelpCircle,
  Clock,
  CheckCircle,
  Mail
} from "lucide-react";
import type { SupportResource } from "@shared/schema";

interface RegionalResourcesProps {
  userRegion: string;
}

export function RegionalResources({ userRegion }: RegionalResourcesProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const { data: resources = [], isLoading } = useQuery<SupportResource[]>({
    queryKey: ["/api/support-resources", userRegion],
  });

  const categories = [
    { id: "all", name: "All Resources", icon: HelpCircle, color: "bg-gray-100 text-gray-700" },
    { id: "emotional", name: "Emotional Support", icon: Heart, color: "bg-red-100 text-red-700" },
    { id: "legal", name: "Legal Assistance", icon: Scale, color: "bg-blue-100 text-blue-700" },
    { id: "practical", name: "Practical Support", icon: Users, color: "bg-green-100 text-green-700" },
    { id: "financial", name: "Financial Guidance", icon: Building, color: "bg-yellow-100 text-yellow-700" },
  ];

  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (resource.description && resource.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === "all" || resource.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Group resources by category for header sections
  const resourcesByCategory = filteredResources.reduce((acc, resource) => {
    const category = resource.category || 'other';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(resource);
    return acc;
  }, {} as Record<string, SupportResource[]>);

  const getCategoryHeader = (categoryId: string) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.name : categoryId.charAt(0).toUpperCase() + categoryId.slice(1);
  };

  const getCategoryIcon = (category: string) => {
    const categoryData = categories.find(cat => cat.id === category);
    const IconComponent = categoryData?.icon || HelpCircle;
    return <IconComponent className="w-4 h-4" />;
  };

  const getCategoryColor = (category: string) => {
    return categories.find(cat => cat.id === category)?.color || "bg-gray-100 text-gray-700";
  };

  const renderRating = (rating: number | null) => {
    if (!rating) return null;
    return (
      <div className="flex items-center gap-1">
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            className={`w-3 h-3 ${
              i < Math.floor(rating)
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            }`}
          />
        ))}
        <span className="text-sm text-gray-600 ml-1">{rating.toFixed(1)}</span>
      </div>
    );
  };

  if (isLoading) {
    return (
      <Card className="border-sage-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="w-5 h-5 text-sage-600" />
            Regional Allied Resources
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-sage-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building className="w-5 h-5 text-sage-600" />
          Regional Allied Resources
        </CardTitle>
        <p className="text-sm text-gray-600">
          Professional support services and organizations in your area
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Search and Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search resources..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("grid")}
            >
              Grid
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("list")}
            >
              List
            </Button>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => {
            const IconComponent = category.icon;
            return (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
                className="flex items-center gap-2"
              >
                <IconComponent className="w-4 h-4" />
                {category.name}
              </Button>
            );
          })}
        </div>

        {/* Resources Display */}
        {filteredResources.length === 0 ? (
          <div className="text-center py-8">
            <Building className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Resources Found</h3>
            <p className="text-gray-600">
              {searchTerm || selectedCategory !== "all"
                ? "Try adjusting your search or filter criteria."
                : "No regional resources are currently available for your area."}
            </p>
          </div>
        ) : selectedCategory === "all" ? (
          /* Display resources organized by category headers */
          <div className="space-y-8">
            {Object.entries(resourcesByCategory).map(([categoryId, categoryResources]) => (
              <div key={categoryId} className="space-y-4">
                {/* Category Header */}
                <div className="flex items-center gap-3 pb-3 border-b-2 border-sage-200">
                  {getCategoryIcon(categoryId)}
                  <h3 className="text-xl font-semibold text-gray-900">
                    {getCategoryHeader(categoryId)}
                  </h3>
                  <span className="text-sm text-gray-500 bg-sage-100 px-3 py-1 rounded-full">
                    {categoryResources.length} {categoryResources.length === 1 ? 'resource' : 'resources'}
                  </span>
                </div>
                
                {/* Resources for this category in two columns */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {categoryResources.map((resource) => (
                    <Card key={resource.id} className="border-gray-200 hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-lg mb-2">{resource.name}</CardTitle>
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className={getCategoryColor(resource.category)}>
                                {resource.type.replace(/_/g, ' ')}
                              </Badge>
                              {resource.isVerified && (
                                <Badge variant="secondary" className="bg-green-100 text-green-700">
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Verified
                                </Badge>
                              )}
                            </div>
                            {resource.description && (
                              <p className="text-sm text-gray-600 mb-3">{resource.description}</p>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 text-sm">
                          {resource.contactPhone && (
                            <div className="flex items-center gap-2">
                              <Phone className="w-4 h-4 text-sage-600" />
                              <a
                                href={`tel:${resource.contactPhone}`}
                                className="text-sage-600 hover:text-sage-700"
                              >
                                {resource.contactPhone}
                              </a>
                            </div>
                          )}
                          {resource.contactEmail && (
                            <div className="flex items-center gap-2">
                              <Mail className="w-4 h-4 text-sage-600" />
                              <a
                                href={`mailto:${resource.contactEmail}`}
                                className="text-sage-600 hover:text-sage-700"
                              >
                                {resource.contactEmail}
                              </a>
                            </div>
                          )}
                          {resource.website && (
                            <div className="flex items-center gap-2">
                              <Globe className="w-4 h-4 text-sage-600" />
                              <a
                                href={resource.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sage-600 hover:text-sage-700"
                              >
                                Visit Website
                              </a>
                            </div>
                          )}
                          {resource.availability && (
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-gray-500" />
                              <span className="text-gray-600">{resource.availability}</span>
                            </div>
                          )}
                          {resource.address && (
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-gray-500" />
                              <span className="text-gray-600">{resource.address}</span>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className={
                              resource.cost === 'free' ? 'border-green-200 text-green-700' :
                              resource.cost === 'sliding_scale' ? 'border-yellow-200 text-yellow-700' :
                              'border-blue-200 text-blue-700'
                            }>
                              {resource.cost === 'free' ? 'Free' :
                               resource.cost === 'sliding_scale' ? 'Sliding Scale' :
                               resource.cost === 'fee_for_service' ? 'Fee-based' :
                               resource.cost}
                            </Badge>
                            {resource.languages && resource.languages.length > 0 && (
                              <span className="text-xs text-gray-500">
                                Languages: {resource.languages.join(', ')}
                              </span>
                            )}
                          </div>
                          {renderRating(resource.rating ? parseFloat(resource.rating) : null)}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={viewMode === "grid" 
            ? "grid grid-cols-1 lg:grid-cols-2 gap-4" 
            : "grid grid-cols-1 lg:grid-cols-2 gap-4"
          }>
            {filteredResources.map((resource) => (
              <Card key={resource.id} className="border-gray-200 hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-2">{resource.name}</CardTitle>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={getCategoryColor(resource.category)}>
                          {getCategoryIcon(resource.category)}
                          <span className="ml-1 capitalize">{resource.category.replace('_', ' ')}</span>
                        </Badge>
                        {resource.rating && renderRating(Number(resource.rating))}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-gray-600 mb-4 line-clamp-2">{resource.description}</p>
                  
                  <div className="space-y-2 mb-4">
                    {resource.contactPhone && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="w-4 h-4 text-gray-500" />
                        <span>{resource.contactPhone}</span>
                      </div>
                    )}
                    {resource.address && (
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="w-4 h-4 text-gray-500" />
                        <span className="line-clamp-1">{resource.address}</span>
                      </div>
                    )}
                    {resource.website && (
                      <div className="flex items-center gap-2 text-sm">
                        <Globe className="w-4 h-4 text-gray-500" />
                        <a 
                          href={resource.website} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 hover:underline truncate"
                        >
                          Visit Website
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1">
                    <Badge variant="secondary" className="text-xs">
                      {resource.type.replace('_', ' ')}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Call to Action */}
        {filteredResources.length > 0 && (
          <div className="bg-sage-50 rounded-lg p-4 text-center">
            <p className="text-sm text-gray-700 mb-2">
              Need additional support or can't find what you're looking for?
            </p>
            <p className="text-xs text-gray-600">
              Contact your local government services or call 211 for comprehensive community resources.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}