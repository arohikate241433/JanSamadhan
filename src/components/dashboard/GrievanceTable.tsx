import { useState } from 'react';
import { Grievance, GrievanceStatus, CATEGORY_LABELS, URGENCY_LABELS, STATUS_LABELS } from '@/types/grievance';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import GrievanceDetailDialog from './GrievanceDetailDialog';

interface GrievanceTableProps {
  grievances: Grievance[];
  onStatusChange: (id: string, status: GrievanceStatus) => void;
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

const GrievanceTable = ({ grievances, onStatusChange }: GrievanceTableProps) => {
  const [selectedGrievance, setSelectedGrievance] = useState<Grievance | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleRowClick = (grievance: Grievance) => {
    setSelectedGrievance(grievance);
    setDialogOpen(true);
  };

  return (
    <>
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold">Complaint ID</TableHead>
              <TableHead className="font-semibold">Category</TableHead>
              <TableHead className="font-semibold">Area</TableHead>
              <TableHead className="font-semibold">Urgency</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold">Date & Time</TableHead>
              <TableHead className="font-semibold">Update Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {grievances.map((grievance) => {
              const createdDate = new Date(grievance.createdAt);
              return (
                <TableRow key={grievance.id} className="hover:bg-muted/30">
                  <TableCell 
                    className="font-medium text-primary cursor-pointer hover:underline"
                    onClick={() => handleRowClick(grievance)}
                  >
                    {grievance.id}
                  </TableCell>
                  <TableCell>{CATEGORY_LABELS[grievance.category]}</TableCell>
                  <TableCell className="max-w-[200px] truncate">{grievance.area}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn('font-medium', urgencyColors[grievance.urgency])}>
                      {URGENCY_LABELS[grievance.urgency]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn('font-medium', statusColors[grievance.status])}>
                      {STATUS_LABELS[grievance.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    <div>{format(createdDate, 'dd MMM yyyy')}</div>
                    <div className="text-muted-foreground text-xs">{format(createdDate, 'HH:mm')}</div>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Select
                      value={grievance.status}
                      onValueChange={(value) => onStatusChange(grievance.id, value as GrievanceStatus)}
                    >
                      <SelectTrigger className="w-[140px] h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="in-progress">In Progress</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <GrievanceDetailDialog
        grievance={selectedGrievance}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </>
  );
};

export default GrievanceTable;
