import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { 
  Phone, 
  Mail, 
  Globe, 
  MapPin, 
  Clock, 
  Star, 
  Heart, 
  Scale, 
  Building2, 
  Users, 
  HeadphonesIcon,
  Filter,
  Search,
  ExternalLink,
  Shield
} from "lucide-react";
import type { SupportResource } from "@shared/schema";
import { cn } from "@/lib/utils";

interface SupportNetworkVisualizerProps {
  userRegion: string;
}

export function SupportNetworkVisualizer({ userRegion }: SupportNetworkVisualizerProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const { data: supportResources = [], isLoading } = useQuery<SupportResource[]>({
    queryKey: ["/api/support-resources", userRegion],
  });

  const categories = [
    { id: "all", name: "All Categories", icon: Filter, color: "bg-gray-500" },
    { id: "emotional", name: "Emotional Support", icon: Heart, color: "bg-purple-500" },
    { id: "legal", name: "Legal Assistance", icon: Scale, color: "bg-sage-500" },
    { id: "financial", name: "Financial Guidance", icon: Building2, color: "bg-coral-500" },
    { id: "practical", name: "Practical Help", icon: Users, color: "bg-softblue-500" },
    { id: "spiritual", name: "Spiritual Care", icon: HeadphonesIcon, color: "bg-amber-500" },
  ];

  const resourceTypes = [
    { id: "all", name: "All Types" },
    { id: "bereavement_counselor", name: "Bereavement Counselors" },
    { id: "funeral_director", name: "Funeral Directors" },
    { id: "legal_aid", name: "Legal Aid Services" },
    { id: "financial_advisor", name: "Financial Advisors" },
    { id: "support_group", name: "Support Groups" },
    { id: "helpline", name: "Helplines" },
  ];

  const filteredResources = useMemo(() => {
    return supportResources.filter((resource: SupportResource) => {
      const matchesCategory = selectedCategory === "all" || resource.category === selectedCategory;
      const matchesType = selectedType === "all" || resource.type === selectedType;
      const matchesSearch = !searchTerm || 
        resource.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.specializations?.some((spec: string) => 
          spec.toLowerCase().includes(searchTerm.toLowerCase())
        );
      
      return matchesCategory && matchesType && matchesSearch;
    });
  }, [supportResources, selectedCategory, selectedType, searchTerm]);

  const getResourceIcon = (type: string) => {
    switch (type) {
      case "bereavement_counselor": return Heart;
      case "funeral_director": return Building2;
      case "legal_aid": return Scale;
      case "financial_advisor": return Building2;
      case "support_group": return Users;
      case "helpline": return Phone;
      default: return Heart;
    }
  };

  const getCategoryColor = (category: string) => {
    const categoryConfig = categories.find(c => c.id === category);
    return categoryConfig?.color || "bg-gray-500";
  };

  const renderResourceCard = (resource: SupportResource) => {
    const Icon = getResourceIcon(resource.type);
    
    return (
      <Card key={resource.id} className="h-full hover:shadow-md transition-shadow duration-200 border-l-4" 
            style={{ borderLeftColor: `var(--${resource.category}-400)` }}>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <div className={cn("p-2 rounded-lg", getCategoryColor(resource.category))}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-lg font-semibold text-gray-900 leading-tight">
                  {resource.name}
                </CardTitle>
                <div className="flex items-center space-x-2 mt-1">
                  <Badge variant="outline" className="text-xs">
                    {resourceTypes.find(t => t.id === resource.type)?.name || resource.type}
                  </Badge>
                  {resource.isVerified && (
                    <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                      <Shield className="w-3 h-3 mr-1" />
                      Verified
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            {resource.rating && (
              <div className="flex items-center space-x-1 text-sm">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-medium">{resource.rating}</span>
                <span className="text-gray-500">({resource.reviewCount})</span>
              </div>
            )}
          </div>
        </CardHeader>
        
        <CardContent className="pt-0">
          {resource.description && (
            <p className="text-sm text-gray-600 mb-4 line-clamp-3">
              {resource.description}
            </p>
          )}
          
          <div className="space-y-3">
            {/* Contact Information */}
            <div className="grid grid-cols-1 gap-2">
              {resource.contactPhone && (
                <div className="flex items-center space-x-2 text-sm">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <a href={`tel:${resource.contactPhone}`} 
                     className="text-softblue-600 hover:text-softblue-700 font-medium">
                    {resource.contactPhone}
                  </a>
                </div>
              )}
              
              {resource.contactEmail && (
                <div className="flex items-center space-x-2 text-sm">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <a href={`mailto:${resource.contactEmail}`} 
                     className="text-softblue-600 hover:text-softblue-700 truncate">
                    {resource.contactEmail}
                  </a>
                </div>
              )}
              
              {resource.website && (
                <div className="flex items-center space-x-2 text-sm">
                  <Globe className="w-4 h-4 text-gray-400" />
                  <a href={resource.website} 
                     target="_blank" 
                     rel="noopener noreferrer" 
                     className="text-softblue-600 hover:text-softblue-700 flex items-center space-x-1">
                    <span className="truncate">Visit Website</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
            
            {/* Additional Information */}
            <div className="space-y-2">
              {resource.availability && (
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span>{resource.availability}</span>
                </div>
              )}
              
              {resource.address && (
                <div className="flex items-start space-x-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                  <span className="line-clamp-2">{resource.address}</span>
                </div>
              )}
              
              {resource.cost && (
                <div className="flex items-center space-x-2 text-sm">
                  <Badge variant="outline" className={cn(
                    "text-xs",
                    resource.cost === "free" ? "bg-green-50 text-green-700 border-green-200" :
                    resource.cost === "sliding_scale" ? "bg-blue-50 text-blue-700 border-blue-200" :
                    "bg-gray-50 text-gray-700 border-gray-200"
                  )}>
                    {resource.cost === "free" ? "Free" :
                     resource.cost === "sliding_scale" ? "Sliding Scale" :
                     resource.cost === "fee_for_service" ? "Fee for Service" :
                     resource.cost}
                  </Badge>
                </div>
              )}
            </div>
            
            {/* Specializations */}
            {resource.specializations && resource.specializations.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-gray-700">Specializations:</p>
                <div className="flex flex-wrap gap-1">
                  {resource.specializations.slice(0, 3).map((spec: string) => (
                    <Badge key={spec} variant="secondary" className="text-xs">
                      {spec}
                    </Badge>
                  ))}
                  {resource.specializations.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{resource.specializations.length - 3} more
                    </Badge>
                  )}
                </div>
              </div>
            )}
            
            {/* Languages */}
            {resource.languages && resource.languages.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-gray-700">Languages:</p>
                <div className="flex flex-wrap gap-1">
                  {resource.languages.slice(0, 4).map((lang: string) => (
                    <Badge key={lang} variant="outline" className="text-xs">
                      {lang}
                    </Badge>
                  ))}
                  {resource.languages.length > 4 && (
                    <Badge variant="outline" className="text-xs">
                      +{resource.languages.length - 4} more
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Loading Support Resources...</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-3">
            <div className="p-2 bg-purple-500 rounded-lg">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Regional Support Network</h3>
              <p className="text-sm text-gray-600 font-normal">
                Discover trusted support resources in your area
              </p>
            </div>
          </CardTitle>
        </CardHeader>
      </Card>

      {/* Filters and Search */}
      <Card className="border-gray-200">
        <CardContent className="pt-6">
          <div className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search support resources, specializations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Separator />
            
            {/* Category Filters */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-gray-700">Categories</h4>
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => {
                  const Icon = category.icon;
                  const isSelected = selectedCategory === category.id;
                  return (
                    <Button
                      key={category.id}
                      variant={isSelected ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedCategory(category.id)}
                      className={cn(
                        "flex items-center space-x-2",
                        isSelected && "bg-purple-600 hover:bg-purple-700"
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{category.name}</span>
                    </Button>
                  );
                })}
              </div>
            </div>
            
            <Separator />
            
            {/* Type Filters */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-gray-700">Service Types</h4>
              <div className="flex flex-wrap gap-2">
                {resourceTypes.map((type) => (
                  <Button
                    key={type.id}
                    variant={selectedType === type.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedType(type.id)}
                    className={cn(
                      selectedType === type.id && "bg-softblue-600 hover:bg-softblue-700"
                    )}
                  >
                    {type.name}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Found {filteredResources.length} resources in your region
          </p>
          
          <div className="flex items-center space-x-2">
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

        {filteredResources.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No resources found</h3>
              <p className="text-gray-600 mb-4">
                Try adjusting your search criteria or check back later for new resources.
              </p>
              <Button variant="outline" onClick={() => {
                setSelectedCategory("all");
                setSelectedType("all");
                setSearchTerm("");
              }}>
                Clear all filters
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className={cn(
            viewMode === "grid" 
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              : "space-y-4"
          )}>
            {filteredResources.map(renderResourceCard)}
          </div>
        )}
      </div>
    </div>
  );
}