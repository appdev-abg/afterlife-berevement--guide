import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatRegionNameWithCountry } from "@/lib/regionUtils";
import type { Region } from "@shared/schema";

interface RegionSelectorProps {
  regions: Region[];
  currentRegion: string;
  onRegionChange: (regionId: string) => void;
  isLoading?: boolean;
}

export function RegionSelector({ regions, currentRegion, onRegionChange, isLoading }: RegionSelectorProps) {
  const currentRegionData = regions.find(r => r.id === currentRegion);

  return (
    <Select 
      value={currentRegion} 
      onValueChange={onRegionChange}
      disabled={isLoading}
    >
      <SelectTrigger className="bg-white border border-sage-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-sage-400 focus:border-transparent min-w-[200px]">
        <SelectValue placeholder="Select region">
          {currentRegionData ? (
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-sage-400 rounded-full"></div>
              <span className="font-medium">{formatRegionNameWithCountry(currentRegionData.displayName)}</span>
            </div>
          ) : (
            <span className="text-gray-500">Select region</span>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {regions.map((region) => (
          <SelectItem key={region.id} value={region.id}>
            {formatRegionNameWithCountry(region.displayName)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
