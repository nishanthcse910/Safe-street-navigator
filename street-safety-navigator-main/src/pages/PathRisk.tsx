
import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Navigation from '@/components/Navigation';
import { mockCases } from '@/data/mockData';
import { Shield, AlertTriangle, Route, Crosshair, RotateCcw, Navigation2 } from 'lucide-react';

declare global {
  interface Window {
    google: any;
    initPathMap: () => void;
  }
}

const PathRisk = () => {
  const navigate = useNavigate();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const polylineRef = useRef<any>(null);
  const circlesRef = useRef<any[]>([]);
  const sourceMarkerRef = useRef<any>(null);
  const destMarkerRef = useRef<any>(null);

  const [source, setSource] = useState<{ lat: number; lng: number } | null>(null);
  const [destination, setDestination] = useState<{ lat: number; lng: number } | null>(null);
  const [selectingMode, setSelectingMode] = useState<'source' | 'destination' | null>('source');
  const [routeAnalyzed, setRouteAnalyzed] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  // Initialize Google Map
  useEffect(() => {
    if (window.google?.maps) {
      initMap();
      return;
    }
    const apiKey = 'AIzaSyDTRlpirVssP8_Rtmy6u5_5FHa-XRiTbPo';
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=visualization&callback=initPathMap`;
    script.async = true;
    script.defer = true;
    window.initPathMap = initMap;
    script.onerror = () => setMapError('Failed to load Google Maps.');
    document.head.appendChild(script);
    return () => { window.initPathMap = () => {}; };
  }, []);

  const initMap = () => {
    if (!mapRef.current) return;
    try {
      const map = new window.google.maps.Map(mapRef.current, {
        center: { lat: 13.0827, lng: 80.2707 },
        zoom: 13,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        styles: [
          { elementType: 'geometry', stylers: [{ color: '#1a1a2e' }] },
          { elementType: 'labels.text.stroke', stylers: [{ color: '#1a1a2e' }] },
          { elementType: 'labels.text.fill', stylers: [{ color: '#8899aa' }] },
          { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2a2a4a' }] },
          { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0e1a2b' }] },
        ],
      });
      map.addListener('click', (e: any) => {
        handleMapClick(e.latLng.lat(), e.latLng.lng());
      });
      mapInstance.current = map;
      setMapLoaded(true);
    } catch {
      setMapError('Map could not initialize.');
    }
  };

  const handleMapClick = useCallback((lat: number, lng: number) => {
    setSelectingMode(prev => {
      if (prev === 'source') {
        setSource({ lat, lng });
        setRouteAnalyzed(false);
        return 'destination';
      }
      if (prev === 'destination') {
        setDestination({ lat, lng });
        setRouteAnalyzed(false);
        return null;
      }
      return prev;
    });
  }, []);

  // Update source/dest markers on map
  useEffect(() => {
    if (!mapInstance.current || !window.google) return;

    // Source marker
    if (sourceMarkerRef.current) sourceMarkerRef.current.setMap(null);
    if (source) {
      sourceMarkerRef.current = new window.google.maps.Marker({
        position: source,
        map: mapInstance.current,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: 10,
          fillColor: '#00BFFF',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 3,
        },
        title: 'Source',
      });
    }

    // Destination marker
    if (destMarkerRef.current) destMarkerRef.current.setMap(null);
    if (destination) {
      destMarkerRef.current = new window.google.maps.Marker({
        position: destination,
        map: mapInstance.current,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: 10,
          fillColor: '#9b59b6',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 3,
        },
        title: 'Destination',
      });
    }
  }, [source, destination]);

  const clearRoute = () => {
    polylineRef.current?.setMap(null);
    polylineRef.current = null;
    markersRef.current.forEach(m => m.setMap(null));
    markersRef.current = [];
    circlesRef.current.forEach(c => c.setMap(null));
    circlesRef.current = [];
  };

  const analyzeRoute = () => {
    if (!source || !destination || !mapInstance.current || !window.google) return;
    clearRoute();

    // Draw polyline
    const path = generateMockRoute(source, destination);
    polylineRef.current = new window.google.maps.Polyline({
      path,
      geodesic: true,
      strokeColor: '#00BFFF',
      strokeOpacity: 0.85,
      strokeWeight: 4,
      map: mapInstance.current,
    });

    // Find nearby cases and add markers + risk circles
    const midLat = (source.lat + destination.lat) / 2;
    const midLng = (source.lng + destination.lng) / 2;
    const nearby = mockCases.filter(c => {
      const d = Math.sqrt(Math.pow(c.lat - midLat, 2) + Math.pow(c.lng - midLng, 2));
      return d < 0.15;
    });

    nearby.forEach(c => {
      const color = c.status === 'Solved' ? '#00C853' : c.status === 'Unsolved' ? '#FF3B3B' : '#FFA726';
      const marker = new window.google.maps.Marker({
        position: { lat: c.lat, lng: c.lng },
        map: mapInstance.current,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: 7,
          fillColor: color,
          fillOpacity: 0.9,
          strokeColor: '#fff',
          strokeWeight: 2,
        },
        title: `${c.category} - ${c.status}`,
      });
      const info = new window.google.maps.InfoWindow({
        content: `<div style="padding:6px;font-family:system-ui;"><strong>${c.category}</strong><br/><span style="font-size:12px">${c.description}</span><br/><span style="font-size:11px;color:${color};font-weight:600">${c.status}</span></div>`,
      });
      marker.addListener('click', () => info.open(mapInstance.current, marker));
      markersRef.current.push(marker);

      // Risk heatmap circle
      const severity = c.severity === 'High' ? 3 : c.severity === 'Medium' ? 2 : 1;
      const circle = new window.google.maps.Circle({
        center: { lat: c.lat, lng: c.lng },
        radius: 150 * severity,
        fillColor: color,
        fillOpacity: 0.12,
        strokeColor: color,
        strokeOpacity: 0.25,
        strokeWeight: 1,
        map: mapInstance.current,
      });
      circlesRef.current.push(circle);
    });

    // Fit bounds
    const bounds = new window.google.maps.LatLngBounds();
    bounds.extend(source);
    bounds.extend(destination);
    nearby.forEach(c => bounds.extend({ lat: c.lat, lng: c.lng }));
    mapInstance.current.fitBounds(bounds, 60);

    setRouteAnalyzed(true);
  };

  const generateMockRoute = (s: { lat: number; lng: number }, d: { lat: number; lng: number }) => {
    const steps = 8;
    const points = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const jitterLat = (Math.random() - 0.5) * 0.008;
      const jitterLng = (Math.random() - 0.5) * 0.008;
      points.push({
        lat: s.lat + (d.lat - s.lat) * t + (i > 0 && i < steps ? jitterLat : 0),
        lng: s.lng + (d.lng - s.lng) * t + (i > 0 && i < steps ? jitterLng : 0),
      });
    }
    return points;
  };

  const resetSelection = () => {
    clearRoute();
    sourceMarkerRef.current?.setMap(null);
    destMarkerRef.current?.setMap(null);
    setSource(null);
    setDestination(null);
    setSelectingMode('source');
    setRouteAnalyzed(false);
  };

  // Route analysis data
  const routeAnalysis = useMemo(() => {
    if (!source || !destination || !routeAnalyzed) return null;
    const midLat = (source.lat + destination.lat) / 2;
    const midLng = (source.lng + destination.lng) / 2;
    const nearby = mockCases.filter(c => Math.sqrt(Math.pow(c.lat - midLat, 2) + Math.pow(c.lng - midLng, 2)) < 0.15);
    const highCount = nearby.filter(c => c.severity === 'High').length;
    const medCount = nearby.filter(c => c.severity === 'Medium').length;
    const weight = highCount * 3 + medCount * 2 + (nearby.length - highCount - medCount);
    const safetyScore = Math.max(10, 100 - weight * 12);
    const riskLevel = safetyScore >= 75 ? 'Low' : safetyScore >= 45 ? 'Medium' : 'High';
    return { nearby, safetyScore, riskLevel };
  }, [source, destination, routeAnalyzed]);

  const getRiskColor = (level: string) =>
    level === 'Low' ? 'text-success' : level === 'Medium' ? 'text-warning' : 'text-destructive';

  const getRiskBg = (level: string) =>
    level === 'Low' ? 'bg-success' : level === 'Medium' ? 'bg-warning' : 'bg-destructive';

  const formatCoord = (c: { lat: number; lng: number } | null) =>
    c ? `${c.lat.toFixed(4)}, ${c.lng.toFixed(4)}` : 'Tap on map';

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />
      <div className="flex-1 relative">
        {/* Map */}
        <div className="absolute inset-0">
          {mapError ? (
            <div className="h-full flex items-center justify-center bg-secondary/30">
              <p className="text-muted-foreground text-sm">{mapError}</p>
            </div>
          ) : (
            <div ref={mapRef} className="h-full w-full" />
          )}
          {!mapLoaded && !mapError && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/80">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>

        {/* Top instruction */}
        {selectingMode && (
          <div className="absolute top-3 left-3 right-3 z-10 animate-fade-in">
            <Card className="glass dark:glass border-border/50 shadow-lg">
              <CardContent className="p-3 flex items-center gap-2">
                <Crosshair className="w-4 h-4 text-primary animate-pulse" />
                <span className="text-sm font-medium text-foreground">
                  {selectingMode === 'source' ? 'Tap to set starting point' : 'Tap to set destination'}
                </span>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Bottom Panel */}
        <div className="absolute bottom-0 left-0 right-0 z-10 p-3 space-y-2.5">
          {/* Location info */}
          <Card className="glass dark:glass border-border/50 shadow-xl">
            <CardContent className="p-3 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[hsl(195,100%,50%)] border-2 border-background flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] text-muted-foreground font-medium">SOURCE</p>
                  <p className="text-xs font-medium text-foreground truncate">{formatCoord(source)}</p>
                </div>
                {source && <button onClick={() => { setSource(null); setSelectingMode('source'); clearRoute(); setRouteAnalyzed(false); }} className="text-[10px] text-primary font-medium">Change</button>}
              </div>
              <div className="border-l-2 border-dashed border-border/50 ml-1.5 h-1.5" />
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[hsl(270,50%,55%)] border-2 border-background flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] text-muted-foreground font-medium">DESTINATION</p>
                  <p className="text-xs font-medium text-foreground truncate">{formatCoord(destination)}</p>
                </div>
                {destination && <button onClick={() => { setDestination(null); setSelectingMode('destination'); clearRoute(); setRouteAnalyzed(false); }} className="text-[10px] text-primary font-medium">Change</button>}
              </div>

              <div className="flex gap-2 pt-1.5">
                {source && destination && !routeAnalyzed && (
                  <Button onClick={analyzeRoute} className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground text-sm h-9">
                    <Route className="w-4 h-4 mr-1.5" />
                    Analyze Route
                  </Button>
                )}
                {(source || destination) && (
                  <Button onClick={resetSelection} variant="outline" size="sm" className="text-xs border-border h-9">
                    <RotateCcw className="w-3 h-3 mr-1" />
                    Reset
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {routeAnalysis && (
            <Card className="glass dark:glass border-border/50 shadow-xl animate-fade-in">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-foreground flex items-center gap-1.5">
                    <Navigation2 className="w-4 h-4 text-primary" />
                    Route Analysis
                  </span>
                  <Badge className={`${getRiskBg(routeAnalysis.riskLevel)}/15 ${getRiskColor(routeAnalysis.riskLevel)} border-0 text-xs`}>
                    {routeAnalysis.riskLevel} Risk
                  </Badge>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">Safety Score</span>
                    <span className={`font-bold ${getRiskColor(routeAnalysis.riskLevel)}`}>{routeAnalysis.safetyScore}%</span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-1000 ${getRiskBg(routeAnalysis.riskLevel)}`} style={{ width: `${routeAnalysis.safetyScore}%` }} />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: 'Unsolved', status: 'Unsolved', cls: 'bg-destructive/10 text-destructive' },
                    { label: 'On Process', status: 'On Process', cls: 'bg-warning/10 text-warning' },
                    { label: 'Solved', status: 'Solved', cls: 'bg-success/10 text-success' },
                  ].map(s => (
                    <div key={s.status} className={`rounded-lg p-2 ${s.cls.split(' ')[0]}`}>
                      <p className={`text-lg font-bold ${s.cls.split(' ')[1]}`}>{routeAnalysis.nearby.filter(c => c.status === s.status).length}</p>
                      <p className="text-[10px] text-muted-foreground">{s.label}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default PathRisk;
