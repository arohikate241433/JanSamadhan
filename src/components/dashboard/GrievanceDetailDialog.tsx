import { Grievance, CATEGORY_LABELS, URGENCY_LABELS, STATUS_LABELS } from '@/types/grievance';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { MapPin, Calendar, Clock, Tag, AlertTriangle, FileText } from 'lucide-react';

interface GrievanceDetailDialogProps {
  grievance: Grievance | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const urgencyColors: Record<string, string> = {
  low: 'bg-success/10 text-success border-success/20',
  medium: 'bg-warning/10 text-warning border-warning/20',
  high: 'bg-destructive/10 text-destructive border-destructive/20',
};

const statusColors: Record<string, string> = {
  pending: 'bg-warning/10 text-warning border-warning/20',
  'in-progress': 'bg-info/10 text-info border-info/20',
  resolved: 'bg-success/10 text-success border-success/20',
};

const GrievanceDetailDialog = ({ grievance, open, onOpenChange }: GrievanceDetailDialogProps) => {
  if (!grievance) return null;

  const createdDate = new Date(grievance.createdAt);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-primary">{grievance.id}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 pt-2">
          {/* Status and Urgency */}
          <div className="flex items-center gap-3">
            <Badge variant="outline" className={cn('font-medium', statusColors[grievance.status])}>
              {STATUS_LABELS[grievance.status]}
            </Badge>
            <Badge variant="outline" className={cn('font-medium', urgencyColors[grievance.urgency])}>
              <AlertTriangle className="w-3 h-3 mr-1" />
              {URGENCY_LABELS[grievance.urgency]} Urgency
            </Badge>
          </div>

          {/* Category */}
          <div className="flex items-start gap-3">
            <Tag className="w-4 h-4 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm text-muted-foreground">Category</p>
              <p className="font-medium">{CATEGORY_LABELS[grievance.category]}</p>
            </div>
          </div>

          {/* Description */}
          <div className="flex items-start gap-3">
            <FileText className="w-4 h-4 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm text-muted-foreground">Description</p>
              <p className="font-medium">{grievance.title}</p>
            </div>
          </div>

          {/* Location */}
          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm text-muted-foreground">Location / Area</p>
              <p className="font-medium">{grievance.area}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Coordinates: {grievance.latitude.toFixed(4)}, {grievance.longitude.toFixed(4)}
              </p>
            </div>
          </div>

          {/* Date & Time */}
          <div className="flex items-start gap-3">
            <Calendar className="w-4 h-4 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm text-muted-foreground">Submitted On</p>
              <div className="flex items-center gap-2">
                <p className="font-medium">{format(createdDate, 'dd MMM yyyy')}</p>
                <span className="text-muted-foreground">•</span>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  <span className="text-sm">{format(createdDate, 'HH:mm')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GrievanceDetailDialog;
