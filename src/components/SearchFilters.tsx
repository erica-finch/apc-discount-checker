import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Journal } from '../services/journalService';

interface SearchFiltersProps {
  journals: Journal[];
  selectedFilters: {
    publishers: string[];
    oaModels: string[];
    discounts: string[];
  };
  onFiltersChange: (filters: {
    publishers: string[];
    oaModels: string[];
    discounts: string[];
  }) => void;
}

const SearchFilters: React.FC<SearchFiltersProps> = ({
  journals,
  selectedFilters,
  onFiltersChange
}) => {
  // Extract unique values for each filter category with correct field mapping
  const discounts = [...new Set(
    journals
      .map(journal => journal.discount)
      .filter(value => value && value.trim())
      .map(value => value.trim())
  )].sort();

  const oaModels = [...new Set(
    journals
      .map(journal => journal.oaModel)
      .filter(value => value && value.trim())
      .map(value => value.trim())
  )].sort();

  const publishers = [...new Set(
    journals
      .map(journal => journal.publisher)
      .filter(value => value && value.trim())
      .map(value => value.trim())
  )].sort();

  const handleFilterChange = (category: keyof typeof selectedFilters, value: string, checked: boolean) => {
    const currentValues = selectedFilters[category];
    const newValues = checked
      ? [...currentValues, value]
      : currentValues.filter(v => v !== value);
    
    onFiltersChange({
      ...selectedFilters,
      [category]: newValues
    });
  };

  const FilterSection = ({ 
    title, 
    items, 
    category, 
    maxHeight = "200px" 
  }: { 
    title: string; 
    items: string[]; 
    category: keyof typeof selectedFilters;
    maxHeight?: string;
  }) => (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-sm">{title}</h4>
        {selectedFilters[category].length > 0 && (
          <Badge variant="secondary" className="text-xs">
            {selectedFilters[category].length}
          </Badge>
        )}
      </div>
      <ScrollArea style={{ maxHeight }} className="pr-4">
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item} className="flex items-center space-x-2">
              <Checkbox
                id={`${category}-${item}`}
                checked={selectedFilters[category].includes(item)}
                onCheckedChange={(checked) => 
                  handleFilterChange(category, item, checked as boolean)
                }
              />
              <label
                htmlFor={`${category}-${item}`}
                className="text-sm cursor-pointer flex-1 leading-tight"
              >
                {item}
              </label>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );

  return (
    <div className="space-y-6">
      <FilterSection
        title="Discounts"
        items={discounts}
        category="discounts"
      />
      
      <Separator />
      
      <FilterSection
        title="OA Models"
        items={oaModels}
        category="oaModels"
      />
      
      <Separator />
      
      <FilterSection
        title="Publishers"
        items={publishers}
        category="publishers"
      />
    </div>
  );
};

export default SearchFilters;
