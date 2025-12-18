import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, RefreshCw } from 'lucide-react';
import { Grievance } from '@/types/grievance';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface HeatmapPlaceholderProps {
  grievances: Grievance[];
}

const HeatmapPlaceholder = ({ grievances }: HeatmapPlaceholderProps) => {
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const circleLayersRef = useRef<L.Circle[]>([]);

  // Calculate map center from grievances or use default (Indore)
  const getMapCenter = (): [number, number] => {
    if (grievances.length === 0) {
      return [22.7196, 75.8577]; // Indore coordinates
    }
    
    const validGrievances = grievances.filter(g => g.latitude && g.longitude);
    if (validGrievances.length === 0) {
      return [22.7196, 75.8577];
    }
    
    const avgLat = validGrievances.reduce((sum, g) => {
      const lat = typeof g.latitude === 'string' ? parseFloat(g.latitude) : g.latitude;
      return sum + lat;
    }, 0) / validGrievances.length;
    
    const avgLng = validGrievances.reduce((sum, g) => {
      const lng = typeof g.longitude === 'string' ? parseFloat(g.longitude) : g.longitude;
      return sum + lng;
    }, 0) / validGrievances.length;
    
    return [avgLat, avgLng];
  };

  // Group grievances by area
  const groupGrievancesByArea = (grievances: Grievance[]) => {
    const grouped: { [key: string]: Grievance[] } = {};
    
    grievances.forEach(g => {
      const key = g.area;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(g);
    });
    
    console.log('Grouped grievances by area:', Object.keys(grouped).map(area => `${area}: ${grouped[area].length}`));
    return grouped;
  };

  // Determine circle color based on urgency mix
  const getCircleColor = (group: Grievance[]): string => {
    const hasHigh = group.some(g => g.urgency?.toLowerCase() === 'high');
    const hasMedium = group.some(g => g.urgency?.toLowerCase() === 'medium');
    
    if (hasHigh) return 'red';
    if (hasMedium) return 'orange';
    return 'yellow';
  };

  // Clear all circle layers
  const clearCircles = () => {
    if (!mapInstanceRef.current) return;
    
    circleLayersRef.current.forEach(circle => {
      mapInstanceRef.current!.removeLayer(circle);
    });
    circleLayersRef.current = [];
    console.log('Cleared all circles');
  };

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      center: getMapCenter(),
      zoom: 12,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update circles when grievances change
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    console.log('Updating circles with grievances:', grievances.length);
    console.log('Sample grievance data:', grievances[0]);

    // Clear existing circles
    clearCircles();

    if (grievances.length === 0) return;

    // Filter valid grievances
    const validGrievances = grievances.filter(g => {
      const lat = typeof g.latitude === 'string' ? parseFloat(g.latitude) : g.latitude;
      const lng = typeof g.longitude === 'string' ? parseFloat(g.longitude) : g.longitude;
      return lat && lng && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
    });

    console.log('Valid grievances for mapping:', validGrievances.length);

    if (validGrievances.length === 0) {
      console.warn('No valid grievances with coordinates found');
      return;
    }

    // Group grievances by area
    const grouped = groupGrievancesByArea(validGrievances);

    // Render circles based on rules
    Object.values(grouped).forEach(group => {
      const firstGrievance = group[0];
      const lat = typeof firstGrievance.latitude === 'string' ? parseFloat(firstGrievance.latitude) : firstGrievance.latitude;
      const lng = typeof firstGrievance.longitude === 'string' ? parseFloat(firstGrievance.longitude) : firstGrievance.longitude;
      
      const count = group.length;
      const hasHigh = group.some(g => g.urgency?.toLowerCase() === 'high');
      const highCount = group.filter(g => g.urgency?.toLowerCase() === 'high').length;
      const mediumCount = group.filter(g => g.urgency?.toLowerCase() === 'medium').length;
      const lowCount = group.filter(g => g.urgency?.toLowerCase() === 'low').length;

      console.log(`Area: ${firstGrievance.area}, Count: ${count}, HasHigh: ${hasHigh}`);

      // RULE 1: High urgency grievance → immediate circle
      // RULE 2: Multiple grievances (≥3) in same area → aggregated circle
      if (hasHigh || count >= 3) {
        const radius = 200 + (count * 100);
        const color = getCircleColor(group);
        
        console.log(`Creating circle: area=${firstGrievance.area}, radius=${radius}, color=${color}, count=${count}`);

        const circle = L.circle([lat, lng], {
          radius,
          color,
          fillColor: color,
          fillOpacity: 0.5,
          weight: 2
        }).bindPopup(`
          <div class="p-2">
            <b>${firstGrievance.area}</b><br/>
            Total grievances: ${count}<br/>
            High urgency: ${highCount}<br/>
            Medium urgency: ${mediumCount}<br/>
            Low urgency: ${lowCount}
          </div>
        `);

        circle.addTo(mapInstanceRef.current!);
        circleLayersRef.current.push(circle);
      }
    });

    console.log(`Created ${circleLayersRef.current.length} circles`);

    // Update map center if needed
    const newCenter = getMapCenter();
    mapInstanceRef.current.setView(newCenter, 12);

  }, [grievances]);

  // Auto-refresh functionality
  useEffect(() => {
    const interval = setInterval(() => {
      setIsRefreshing(true);
      
      // Trigger a re-render of circles by updating timestamp
      setTimeout(() => {
        setLastUpdated(new Date());
        setIsRefreshing(false);
        
        // Force re-render of circles if map exists
        if (mapInstanceRef.current && grievances.length > 0) {
          console.log('Auto-refresh: Re-rendering circles');
          clearCircles();
          // The useEffect for grievances will handle re-rendering
        }
      }, 500);
    }, 30000); // Auto-refresh every 30 seconds

    return () => clearInterval(interval);
  }, [grievances]);

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" />
            Live Grievance Heatmap
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              {grievances.length} grievances
            </Badge>
            <RefreshCw className={`w-4 h-4 text-muted-foreground ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="text-xs text-muted-foreground">
              Updated: {lastUpdated.toLocaleTimeString()}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative w-full h-[400px] rounded-lg overflow-hidden border border-border">
          {/* Leaflet Map Container */}
          <div ref={mapRef} className="w-full h-full" />
          
          {/* Empty state overlay */}
          {grievances.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted/80 backdrop-blur-sm">
              <p className="text-muted-foreground font-medium">No grievances found for selected filters</p>
            </div>
          )}
        </div>

        {/* Circle Legend */}
        <div className="space-y-3 mt-4">
          <div className="text-center">
            <p className="text-sm font-medium text-foreground mb-2">Circle Indicators</p>
          </div>
          <div className="flex items-center justify-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-red-500 border-2 border-red-600" />
              <span className="text-sm text-muted-foreground">High Urgency Present</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-orange-400 border-2 border-orange-500" />
              <span className="text-sm text-muted-foreground">Mixed Urgency</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-yellow-400 border-2 border-yellow-500" />
              <span className="text-sm text-muted-foreground">Low Urgency Only</span>
            </div>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Circles appear for high urgency grievances or areas with 3+ complaints</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default HeatmapPlaceholder;
