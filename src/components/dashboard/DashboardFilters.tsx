import { GrievanceCategory, CATEGORY_LABELS } from '@/types/grievance';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Filter } from 'lucide-react';

export type TimeRange = '7' | '14' | '30' | 'all';

interface DashboardFiltersProps {
  categoryFilter: GrievanceCategory | 'all';
  locationFilter: string;
  timeRangeFilter: TimeRange;
  locations: string[];
  onCategoryChange: (value: GrievanceCategory | 'all') => void;
  onLocationChange: (value: string) => void;
  onTimeRangeChange: (value: TimeRange) => void;
}

const DashboardFilters = ({
  categoryFilter,
  locationFilter,
  timeRangeFilter,
  locations,
  onCategoryChange,
  onLocationChange,
  onTimeRangeChange,
}: DashboardFiltersProps) => {
  return (
    <Card>
      <CardContent className="py-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Filter className="w-4 h-4" />
            <span className="text-sm font-medium">Filters:</span>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Category Filter */}
            <Select value={categoryFilter} onValueChange={(v) => onCategoryChange(v as GrievanceCategory | 'all')}>
              <SelectTrigger className="w-[150px] h-9">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Location Filter */}
            <Select value={locationFilter} onValueChange={onLocationChange}>
              <SelectTrigger className="w-[160px] h-9">
                <SelectValue placeholder="Location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                {locations.map((loc) => (
                  <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Time Range Filter */}
            <Select value={timeRangeFilter} onValueChange={(v) => onTimeRangeChange(v as TimeRange)}>
              <SelectTrigger className="w-[140px] h-9">
                <SelectValue placeholder="Time Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Past 7 days</SelectItem>
                <SelectItem value="14">Past 14 days</SelectItem>
                <SelectItem value="30">Past 30 days</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default DashboardFilters;
