import React, { memo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Trash2, 
  MapPin, 
  AlertTriangle, 
  Shield, 
  Car, 
  UserX, 
  Eye, 
  MapPinned,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export interface Report {
  id: string;
  type: string;
  description?: string;
  location: string;
  date: string;
  time: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'Verified' | 'Resolved' | 'Active' | 'Closed';
  coordinates?: { lat: number; lng: number };
  mediaUri?: string;
}

interface ReportCardProps {
  report: Report;
  index: number;
  onDelete: (id: string) => void;
  onViewOnMap: (report: Report) => void;
}

const getCategoryIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case 'traffic violation':
      return Car;
    case 'harassment':
      return UserX;
    case 'suspicious activity':
      return Eye;
    case 'unsafe area':
      return MapPinned;
    default:
      return AlertTriangle;
  }
};

const ReportCard = memo(({ report, index, onDelete, onViewOnMap }: ReportCardProps) => {
  const [expanded, setExpanded] = useState(false);
  
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Low': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300';
      case 'Medium': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300';
      case 'High': return 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'Verified': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
      case 'Resolved': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300';
      case 'Active': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'Closed': return 'bg-muted text-muted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getRiskIconColor = (level: string) => {
    switch (level) {
      case 'Low': return 'text-emerald-600 dark:text-emerald-400';
      case 'Medium': return 'text-amber-600 dark:text-amber-400';
      case 'High': return 'text-rose-600 dark:text-rose-400';
      default: return 'text-muted-foreground';
    }
  };

  const getRiskBgColor = (level: string) => {
    switch (level) {
      case 'Low': return 'bg-emerald-100 dark:bg-emerald-900/20';
      case 'Medium': return 'bg-amber-100 dark:bg-amber-900/20';
      case 'High': return 'bg-rose-100 dark:bg-rose-900/20';
      default: return 'bg-muted';
    }
  };

  const CategoryIcon = getCategoryIcon(report.type);
  const description = report.description || `${report.type} reported at ${report.location}`;
  const shouldTruncate = description.length > 80;
  const displayDescription = shouldTruncate && !expanded 
    ? description.slice(0, 80) + '...' 
    : description;

  return (
    <Card 
      className="border border-border bg-card overflow-hidden transition-all duration-300 hover:shadow-lg"
      style={{
        animation: `slideUp 0.4s ease-out ${index * 0.1}s both`
      }}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          {/* Category Icon */}
          <div className={`p-3 rounded-xl ${getRiskBgColor(report.riskLevel)} shrink-0`}>
            <CategoryIcon className={`w-5 h-5 ${getRiskIconColor(report.riskLevel)}`} />
          </div>
          
          {/* Content */}
          <div className="flex-1 min-w-0 space-y-2">
            {/* Header */}
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <h3 className="font-semibold text-foreground text-base">
                {report.type}
              </h3>
              <div className="flex gap-2 flex-wrap">
                <Badge className={`${getRiskColor(report.riskLevel)} text-xs font-medium`}>
                  {report.riskLevel} Risk
                </Badge>
                <Badge className={`${getStatusColor(report.status)} text-xs font-medium`}>
                  {report.status}
                </Badge>
              </div>
            </div>
            
            {/* Description */}
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground leading-relaxed">
                {displayDescription}
              </p>
              {shouldTruncate && (
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors font-medium"
                >
                  {expanded ? (
                    <>Show Less <ChevronUp className="w-3 h-3" /></>
                  ) : (
                    <>Read More <ChevronDown className="w-3 h-3" /></>
                  )}
                </button>
              )}
            </div>
            
            {/* Location */}
            <p className="text-sm text-muted-foreground flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              {report.location}
            </p>
            
            {/* Date/Time */}
            <p className="text-xs text-muted-foreground/70">
              {report.date} at {report.time}
            </p>
          </div>
        </div>
        
        {/* Actions */}
        <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-border">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onViewOnMap(report)}
            className="gap-2"
          >
            <MapPin className="w-4 h-4" />
            View on Map
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onDelete(report.id)}
            className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  );
});

ReportCard.displayName = 'ReportCard';

export default ReportCard;
