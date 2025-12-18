import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Grievance, GrievanceStatus, GrievanceCategory } from '@/types/grievance';
import StatCard from '@/components/dashboard/StatCard';
import GrievanceTable from '@/components/dashboard/GrievanceTable';
import HeatmapPlaceholder from '@/components/dashboard/HeatmapPlaceholder';
import { CategoryChart, LocationChart } from '@/components/dashboard/Charts';
import DashboardFilters, { TimeRange } from '@/components/dashboard/DashboardFilters';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { 
  ClipboardList, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  LogOut,
  Shield,
  BarChart3
} from 'lucide-react';
import { subDays, isAfter, parseISO } from 'date-fns';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [grievances, setGrievances] = useState<Grievance[]>([]);
  const [stats, setStats] = useState({ total: 0, highUrgency: 0, pending: 0, resolved: 0 });
  const [loading, setLoading] = useState(true);

  // Filter states
  const [categoryFilter, setCategoryFilter] = useState<GrievanceCategory | 'all'>('all');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [timeRangeFilter, setTimeRangeFilter] = useState<TimeRange>('all');

  // Get unique locations from grievances
  const locations = useMemo(() => {
    const uniqueLocations = new Set(grievances.map((g) => g.area.split(',')[0]));
    return Array.from(uniqueLocations).sort();
  }, [grievances]);

  // Apply filters to grievances
  const filteredGrievances = useMemo(() => {
    return grievances.filter((g) => {
      // Category filter
      if (categoryFilter !== 'all' && g.category !== categoryFilter) {
        return false;
      }
      
      // Location filter
      if (locationFilter !== 'all' && !g.area.startsWith(locationFilter)) {
        return false;
      }
      
      // Time range filter
      if (timeRangeFilter !== 'all') {
        const daysAgo = parseInt(timeRangeFilter);
        const cutoffDate = subDays(new Date(), daysAgo);
        const grievanceDate = parseISO(g.createdAt);
        if (!isAfter(grievanceDate, cutoffDate)) {
          return false;
        }
      }
      
      return true;
    });
  }, [grievances, categoryFilter, locationFilter, timeRangeFilter]);

  useEffect(() => {
    if (!user || user.role !== 'authority') {
      navigate('/');
    } else {
      fetchGrievances();
      fetchStats();
    }
  }, [user, navigate]);

  const fetchGrievances = async () => {
    try {
      console.log('Fetching grievances from API...');
      const response = await fetch('/api/grievances');
      const data = await response.json();
      console.log('Received grievances:', data.length);
      console.log('Sample grievance:', data[0]);
      setGrievances(data);
    } catch (error) {
      console.error('Failed to fetch grievances:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/grievances/summary');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleStatusChange = async (id: string, newStatus: GrievanceStatus) => {
    try {
      console.log(`Updating status for grievance ${id} to ${newStatus}`);
      
      const response = await fetch(`/api/grievances/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Status update response:', result);
        
        // Update local state immediately for UI responsiveness
        setGrievances((prev) =>
          prev.map((g) => (g.id === id ? { ...g, status: newStatus } : g))
        );
        
        // Refresh data from server to ensure consistency
        setTimeout(() => {
          fetchGrievances();
        }, 500);
        
        toast({
          title: 'Status Updated',
          description: `Grievance ${id} marked as ${newStatus.replace('-', ' ')}.`,
        });

        // Refresh stats
        fetchStats();
      } else {
        const errorData = await response.json();
        console.error('Status update failed:', errorData);
        throw new Error(errorData.error || 'Failed to update status');
      }
    } catch (error) {
      console.error('Status update error:', error);
      toast({
        title: 'Update Failed',
        description: 'Failed to update grievance status.',
        variant: 'destructive',
      });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-semibold text-foreground">Authority Dashboard</h1>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 py-8 space-y-8">
        {/* Page Title */}
        <div className="animate-fade-in">
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-primary" />
            Grievance Analytics
          </h2>
          <p className="text-muted-foreground mt-1">
            Monitor and manage public grievances in real-time
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-up">
          <StatCard
            title="Total Grievances"
            value={stats.total}
            icon={<ClipboardList className="w-6 h-6" />}
            trend="All time"
          />
          <StatCard
            title="High Urgency"
            value={stats.highUrgency}
            icon={<AlertTriangle className="w-6 h-6" />}
            variant="destructive"
            trend="Requires immediate attention"
          />
          <StatCard
            title="Pending"
            value={stats.pending}
            icon={<Clock className="w-6 h-6" />}
            variant="warning"
            trend="Awaiting action"
          />
          <StatCard
            title="Resolved"
            value={stats.resolved}
            icon={<CheckCircle2 className="w-6 h-6" />}
            variant="success"
            trend="Successfully closed"
          />
        </div>

        {/* Filters */}
        <div className="animate-slide-up" style={{ animationDelay: '0.05s' }}>
          <DashboardFilters
            categoryFilter={categoryFilter}
            locationFilter={locationFilter}
            timeRangeFilter={timeRangeFilter}
            locations={locations}
            onCategoryChange={setCategoryFilter}
            onLocationChange={setLocationFilter}
            onTimeRangeChange={setTimeRangeFilter}
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <CategoryChart grievances={filteredGrievances} />
          </div>
          <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <LocationChart grievances={filteredGrievances} />
          </div>
        </div>

        {/* Heatmap */}
        <div className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <HeatmapPlaceholder grievances={filteredGrievances} />
        </div>

        {/* Grievance Table */}
        <div className="space-y-4 animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <h3 className="text-xl font-semibold text-foreground">Grievance List</h3>
          {loading ? (
            <div className="text-center py-8">Loading grievances...</div>
          ) : (
            <GrievanceTable grievances={grievances} onStatusChange={handleStatusChange} />
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
