import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { GrievanceCategory, UrgencyLevel, CATEGORY_LABELS, URGENCY_LABELS } from '@/types/grievance';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { MapPin, Loader2, CheckCircle2, LogOut, AlertCircle, Navigation } from 'lucide-react';

const GrievanceForm = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GrievanceCategory | ''>('');
  const [urgency, setUrgency] = useState<UrgencyLevel>('medium');
  const [area, setArea] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [locationStatus, setLocationStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!user) {
      navigate('/');
    }
  }, [user, navigate]);

  useEffect(() => {
    requestLocation();
  }, []);

  const requestLocation = () => {
    setLocationStatus('loading');
    
    if (!navigator.geolocation) {
      setLocationStatus('error');
      toast({
        title: 'Geolocation not supported',
        description: 'Please enter your location manually.',
        variant: 'destructive',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude.toFixed(6));
        setLongitude(position.coords.longitude.toFixed(6));
        setLocationStatus('success');
        toast({
          title: 'Location detected',
          description: 'Your location has been automatically captured.',
        });
      },
      () => {
        setLocationStatus('error');
        toast({
          title: 'Location access denied',
          description: 'Please enter your location manually below.',
          variant: 'destructive',
        });
      }
    );
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) newErrors.title = 'Description is required';
    if (!category) newErrors.category = 'Category is required';
    if (!area.trim()) newErrors.area = 'Area/Landmark is required';
    if (!latitude || !longitude) newErrors.location = 'Location is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/grievances', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          category,
          urgency,
          area,
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit grievance');
      }

      setIsSubmitted(true);
      toast({
        title: 'Grievance Submitted',
        description: 'Your complaint has been registered successfully. You will receive updates via email.',
      });
    } catch (error) {
      toast({
        title: 'Submission Failed',
        description: 'Failed to submit grievance. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const resetForm = () => {
    setTitle('');
    setCategory('');
    setUrgency('medium');
    setArea('');
    setIsSubmitted(false);
    requestLocation();
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-2xl mx-auto pt-12">
          <Card className="text-center animate-fade-in">
            <CardContent className="pt-12 pb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-success/10 mb-6">
                <CheckCircle2 className="w-10 h-10 text-success" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-2">
                Grievance Submitted Successfully!
              </h2>
              <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                Your complaint has been registered. A reference number will be sent to your email shortly.
                The concerned authority will review and address your grievance.
              </p>
              <div className="flex gap-4 justify-center">
                <Button onClick={resetForm}>
                  Submit Another Grievance
                </Button>
                <Button variant="outline" onClick={handleLogout}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <MapPin className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-semibold text-foreground">Grievance Portal</h1>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4 py-8">
        <div className="mb-8 animate-fade-in">
          <h2 className="text-2xl font-bold text-foreground">Submit a Grievance</h2>
          <p className="text-muted-foreground mt-1">
            Report issues in your area. Your complaint will be directed to the appropriate authority.
          </p>
        </div>

        <Card className="animate-slide-up">
          <CardHeader>
            <CardTitle>Grievance Details</CardTitle>
            <CardDescription>
              Please provide accurate information to help us address your concern effectively.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Grievance Description *</Label>
                <Textarea
                  id="title"
                  placeholder="Describe your grievance in detail..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="min-h-[120px] resize-none"
                />
                {errors.title && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.title}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Category *</Label>
                  <Select value={category} onValueChange={(v) => setCategory(v as GrievanceCategory)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.category && (
                    <p className="text-sm text-destructive flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.category}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Urgency Level *</Label>
                  <RadioGroup
                    value={urgency}
                    onValueChange={(v) => setUrgency(v as UrgencyLevel)}
                    className="flex gap-4"
                  >
                    {Object.entries(URGENCY_LABELS).map(([value, label]) => (
                      <div key={value} className="flex items-center space-x-2">
                        <RadioGroupItem value={value} id={value} />
                        <Label htmlFor={value} className="cursor-pointer font-normal">
                          {label}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="area">Area / Landmark *</Label>
                <Input
                  id="area"
                  placeholder="e.g., Near City Mall, Sector 15"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                />
                {errors.area && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.area}
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Location *</Label>
                  {locationStatus === 'success' && (
                    <span className="text-sm text-success flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Location detected
                    </span>
                  )}
                  {locationStatus === 'loading' && (
                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                      <Loader2 className="w-4 h-4 animate-spin" /> Detecting...
                    </span>
                  )}
                </div>
                
                {locationStatus === 'error' && (
                  <div className="bg-warning/10 border border-warning/20 rounded-lg p-3 mb-3">
                    <p className="text-sm text-warning-foreground flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-warning" />
                      Location access denied. Please enter coordinates manually or try again.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={requestLocation}
                    >
                      <Navigation className="w-4 h-4 mr-2" />
                      Retry Location
                    </Button>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="latitude" className="text-sm text-muted-foreground">
                      Latitude
                    </Label>
                    <Input
                      id="latitude"
                      placeholder="e.g., 28.6139"
                      value={latitude}
                      onChange={(e) => setLatitude(e.target.value)}
                      disabled={locationStatus === 'loading'}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="longitude" className="text-sm text-muted-foreground">
                      Longitude
                    </Label>
                    <Input
                      id="longitude"
                      placeholder="e.g., 77.2090"
                      value={longitude}
                      onChange={(e) => setLongitude(e.target.value)}
                      disabled={locationStatus === 'loading'}
                    />
                  </div>
                </div>
                {errors.location && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.location}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full h-12 font-semibold"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Submit Grievance'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default GrievanceForm;
