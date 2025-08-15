import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Download, 
  FileText, 
  Scale, 
  CheckCircle, 
  Circle,
  AlertTriangle,
  Calendar,
  MapPin,
  Printer
} from "lucide-react";
import { SupportiveTooltip } from "./SupportiveTooltip";
import type { Task, Region } from "@shared/schema";

interface LegalChecklistProps {
  userRegion?: string;
  tasks?: Task[];
}

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  timeframe: string;
  required: boolean;
  completed: boolean;
  notes?: string;
}

export function LegalChecklist({ userRegion, tasks = [] }: LegalChecklistProps) {
  const [selectedRegion, setSelectedRegion] = useState(userRegion || '');
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  // Fetch available regions
  const { data: regions = [] } = useQuery<Region[]>({
    queryKey: ["/api/regions"],
  });

  // Get legal tasks for the selected region
  const legalTasks = tasks.filter(task => 
    task.categoryId === 'legal' && 
    (task.regionId === selectedRegion || task.regionId === null)
  );

  // Transform tasks into checklist items
  const checklistItems: ChecklistItem[] = legalTasks.map(task => ({
    id: task.id,
    title: task.title,
    description: task.description || '',
    category: 'Legal Requirement',
    priority: task.priority as 'high' | 'medium' | 'low',
    timeframe: getTaskTimeframe(task.title),
    required: isRequiredTask(task.title),
    completed: task.status === 'completed',
    notes: task.notes || ''
  }));

  // Add standard legal requirements that might not be in tasks
  const standardRequirements = getStandardLegalRequirements(selectedRegion);
  const allItems = [...checklistItems, ...standardRequirements];

  function getTaskTimeframe(title: string): string {
    if (title.toLowerCase().includes('death certificate')) return 'Within 1 week';
    if (title.toLowerCase().includes('probate')) return '6-12 months';
    if (title.toLowerCase().includes('tax') || title.toLowerCase().includes('irs')) return 'By tax deadline';
    if (title.toLowerCase().includes('social security')) return 'Within 30 days';
    if (title.toLowerCase().includes('will')) return 'Within 30 days';
    return 'As needed';
  }

  function isRequiredTask(title: string): boolean {
    const requiredKeywords = ['death certificate', 'probate', 'tax', 'social security', 'pension'];
    return requiredKeywords.some(keyword => title.toLowerCase().includes(keyword));
  }

  function getStandardLegalRequirements(regionId: string): ChecklistItem[] {
    const region = regions.find(r => r.id === regionId);
    if (!region) return [];

    const country = regionId.split('-')[0];
    const baseRequirements: ChecklistItem[] = [
      {
        id: 'death-cert',
        title: 'Obtain Official Death Certificate',
        description: 'Get multiple certified copies of the death certificate from vital records office',
        category: 'Vital Records',
        priority: 'high',
        timeframe: 'Within 1 week',
        required: true,
        completed: false
      },
      {
        id: 'will-locate',
        title: 'Locate and Review Will',
        description: 'Find the original will and any codicils, review beneficiaries and executor',
        category: 'Estate Planning',
        priority: 'high',
        timeframe: 'Within 30 days',
        required: true,
        completed: false
      }
    ];

    // Add country-specific requirements
    if (country === 'us') {
      baseRequirements.push(
        {
          id: 'ss-notify',
          title: 'Notify Social Security Administration',
          description: 'Report death to SSA and apply for survivor benefits if applicable',
          category: 'Government Benefits',
          priority: 'high',
          timeframe: 'Within 30 days',
          required: true,
          completed: false
        },
        {
          id: 'irs-notify',
          title: 'File Final Tax Return',
          description: 'Prepare and file deceased person\'s final income tax return',
          category: 'Tax Obligations',
          priority: 'high',
          timeframe: 'By April 15',
          required: true,
          completed: false
        }
      );
    } else if (country === 'uk') {
      baseRequirements.push(
        {
          id: 'hmrc-notify',
          title: 'Notify HMRC of Death',
          description: 'Report death to HM Revenue & Customs for tax purposes',
          category: 'Tax Obligations',
          priority: 'high',
          timeframe: 'Within 30 days',
          required: true,
          completed: false
        },
        {
          id: 'probate-apply',
          title: 'Apply for Grant of Probate',
          description: 'Apply for legal authority to administer the estate',
          category: 'Probate',
          priority: 'high',
          timeframe: '6-12 months',
          required: true,
          completed: false
        }
      );
    } else if (country === 'ca') {
      baseRequirements.push(
        {
          id: 'cra-notify',
          title: 'Notify Canada Revenue Agency',
          description: 'Report death to CRA and file final tax return',
          category: 'Tax Obligations',
          priority: 'high',
          timeframe: 'Within 30 days',
          required: true,
          completed: false
        },
        {
          id: 'cpp-notify',
          title: 'Apply for CPP Death Benefit',
          description: 'Apply for Canada Pension Plan death benefit and survivor benefits',
          category: 'Government Benefits',
          priority: 'high',
          timeframe: 'Within 60 days',
          required: true,
          completed: false
        }
      );
    }

    return baseRequirements;
  }

  const handleItemCheck = (itemId: string) => {
    const newChecked = new Set(checkedItems);
    if (newChecked.has(itemId)) {
      newChecked.delete(itemId);
    } else {
      newChecked.add(itemId);
    }
    setCheckedItems(newChecked);
  };

  const generatePDF = async () => {
    setIsGeneratingPDF(true);
    try {
      const response = await fetch('/api/legal-checklist/pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          regionId: selectedRegion,
          items: allItems,
          checkedItems: Array.from(checkedItems)
        }),
      });

      if (!response.ok) throw new Error('Failed to generate PDF');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `legal-checklist-${selectedRegion}-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const selectedRegionData = regions.find(r => r.id === selectedRegion);
  const completedCount = allItems.filter(item => item.completed || checkedItems.has(item.id)).length;
  const totalCount = allItems.length;
  const requiredCount = allItems.filter(item => item.required).length;
  const completedRequiredCount = allItems.filter(item => 
    item.required && (item.completed || checkedItems.has(item.id))
  ).length;

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Scale className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <CardTitle className="flex items-center gap-2">
                Legal Requirements Checklist
                <SupportiveTooltip 
                  content="A comprehensive checklist of legal requirements specific to your region. Use this to track progress and ensure nothing important is missed."
                  side="right"
                />
              </CardTitle>
              <p className="text-sm text-gray-600">
                Track mandatory legal tasks and generate PDF reports
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={generatePDF}
              disabled={!selectedRegion || isGeneratingPDF}
              className="flex items-center gap-2"
            >
              {isGeneratingPDF ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Download PDF
                </>
              )}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Region Selection */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-gray-500" />
            <label className="text-sm font-medium">Select Region:</label>
          </div>
          <Select value={selectedRegion} onValueChange={setSelectedRegion}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Choose your region..." />
            </SelectTrigger>
            <SelectContent>
              {regions.map((region) => (
                <SelectItem key={region.id} value={region.id}>
                  {region.displayName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Progress Summary */}
        {selectedRegion && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <CheckCircle className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-900">Overall Progress</span>
              </div>
              <div className="text-2xl font-bold text-blue-900">
                {totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}%
              </div>
              <div className="text-xs text-blue-700">
                {completedCount} of {totalCount} completed
              </div>
            </div>

            <div className="bg-red-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <span className="text-sm font-medium text-red-900">Required Items</span>
              </div>
              <div className="text-2xl font-bold text-red-900">
                {completedRequiredCount}/{requiredCount}
              </div>
              <div className="text-xs text-red-700">
                Critical legal requirements
              </div>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Calendar className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-green-900">Region</span>
              </div>
              <div className="text-lg font-bold text-green-900">
                {selectedRegionData?.displayName}
              </div>
              <div className="text-xs text-green-700">
                Current jurisdiction
              </div>
            </div>
          </div>
        )}

        {/* Checklist Items */}
        {selectedRegion && allItems.length > 0 ? (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-900">Legal Requirements</h3>
            {allItems.map((item) => {
              const isChecked = item.completed || checkedItems.has(item.id);
              return (
                <div
                  key={item.id}
                  className={`border rounded-lg p-4 transition-all ${
                    isChecked ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Checkbox
                      checked={isChecked}
                      onCheckedChange={() => handleItemCheck(item.id)}
                      className="mt-1"
                    />
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <h4 className={`font-medium ${isChecked ? 'text-green-900 line-through' : 'text-gray-900'}`}>
                          {item.title}
                        </h4>
                        <div className="flex items-center gap-1">
                          {item.required && (
                            <Badge variant="destructive" className="text-xs">
                              Required
                            </Badge>
                          )}
                          <Badge 
                            variant={item.priority === 'high' ? 'destructive' : item.priority === 'medium' ? 'default' : 'secondary'}
                            className="text-xs"
                          >
                            {item.priority} priority
                          </Badge>
                        </div>
                      </div>
                      <p className={`text-sm ${isChecked ? 'text-green-700' : 'text-gray-600'}`}>
                        {item.description}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>Category: {item.category}</span>
                        <span>Timeframe: {item.timeframe}</span>
                      </div>
                      {item.notes && (
                        <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                          <strong>Notes:</strong> {item.notes}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : selectedRegion ? (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Legal Requirements Found</h3>
            <p className="text-gray-600">
              No specific legal requirements are available for this region yet.
            </p>
          </div>
        ) : (
          <div className="text-center py-8">
            <Scale className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Select Your Region</h3>
            <p className="text-gray-600">
              Choose your region above to view legal requirements and generate a checklist.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}