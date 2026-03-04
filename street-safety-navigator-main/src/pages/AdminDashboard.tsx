
import React, { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Navigation from '@/components/Navigation';
import { mockCases, type MockCase } from '@/data/mockData';
import { FileText, CheckCircle, XCircle, Clock, MapPin, Filter, Shield } from 'lucide-react';

type FilterType = 'All' | 'Solved' | 'Unsolved' | 'On Process';

const filters: { label: FilterType; icon: React.ElementType }[] = [
  { label: 'All', icon: Filter },
  { label: 'Solved', icon: CheckCircle },
  { label: 'Unsolved', icon: XCircle },
  { label: 'On Process', icon: Clock },
];

const AdminDashboard = () => {
  const [cases, setCases] = useState<MockCase[]>(mockCases);
  const [activeFilter, setActiveFilter] = useState<FilterType>('All');

  const filteredCases = useMemo(() => {
    if (activeFilter === 'All') return cases;
    return cases.filter(c => c.status === activeFilter);
  }, [cases, activeFilter]);

  const updateStatus = (id: string, status: MockCase['status']) => {
    setCases(prev => prev.map(c => c.id === id ? { ...c, status } : c));
  };

  const counts = useMemo(() => ({
    total: cases.length,
    solved: cases.filter(c => c.status === 'Solved').length,
    unsolved: cases.filter(c => c.status === 'Unsolved').length,
    onProcess: cases.filter(c => c.status === 'On Process').length,
  }), [cases]);

  const stats = [
    { label: 'Total', value: counts.total, icon: FileText, color: 'text-primary', bg: 'bg-primary/10', border: 'border-primary/20' },
    { label: 'Solved', value: counts.solved, icon: CheckCircle, color: 'text-success', bg: 'bg-success/10', border: 'border-success/20' },
    { label: 'Unsolved', value: counts.unsolved, icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10', border: 'border-destructive/20' },
    { label: 'On Process', value: counts.onProcess, icon: Clock, color: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/20' },
  ];

  const getStatusClasses = (status: string) => {
    switch (status) {
      case 'Solved': return 'bg-success/15 text-success border-success/30';
      case 'Unsolved': return 'bg-destructive/15 text-destructive border-destructive/30';
      case 'On Process': return 'bg-warning/15 text-warning border-warning/30';
      default: return '';
    }
  };

  const getSeverityClasses = (severity: string) => {
    switch (severity) {
      case 'High': return 'text-destructive';
      case 'Medium': return 'text-warning';
      case 'Low': return 'text-success';
      default: return 'text-muted-foreground';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-6 pb-24 max-w-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center gap-3 animate-fade-in">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Shield className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground leading-tight">Admin Dashboard</h1>
            <p className="text-muted-foreground text-xs">Manage and monitor reported cases</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-2 animate-fade-in" style={{ animationDelay: '60ms' }}>
          {stats.map((s) => (
            <div key={s.label} className={`rounded-xl border ${s.border} ${s.bg} p-3 text-center`}>
              <s.icon className={`w-4 h-4 ${s.color} mx-auto mb-1.5`} />
              <p className="text-xl font-bold text-foreground leading-none">{s.value}</p>
              <p className="text-[10px] text-muted-foreground mt-1 font-medium">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1.5 p-1 bg-secondary/40 rounded-xl animate-fade-in" style={{ animationDelay: '120ms' }}>
          {filters.map((f) => {
            const isActive = activeFilter === f.label;
            const count = f.label === 'All' ? counts.total :
              f.label === 'Solved' ? counts.solved :
              f.label === 'Unsolved' ? counts.unsolved : counts.onProcess;
            return (
              <button
                key={f.label}
                onClick={() => setActiveFilter(f.label)}
                className={`flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-xs font-semibold transition-all duration-250 ${
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
                }`}
              >
                <f.icon className="w-3 h-3" />
                <span className="hidden sm:inline">{f.label}</span>
                <span className={`text-[10px] font-bold ml-0.5 ${isActive ? 'text-primary-foreground/80' : 'text-muted-foreground/60'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Cases */}
        <div className="space-y-2.5">
          {filteredCases.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground animate-fade-in">
              <Filter className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No cases match this filter.</p>
            </div>
          ) : (
            filteredCases.map((c, i) => (
              <Card
                key={c.id}
                className="glass dark:glass border-border/40 overflow-hidden animate-fade-in"
                style={{ animationDelay: `${180 + i * 40}ms` }}
              >
                <CardContent className="p-4 space-y-3">
                  {/* Top row: ID + badges */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-[11px] text-muted-foreground bg-secondary/60 px-2 py-0.5 rounded">{c.id}</span>
                    <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold border ${getStatusClasses(c.status)}`}>
                      {c.status}
                    </span>
                    <span className={`text-[11px] font-semibold ml-auto ${getSeverityClasses(c.severity)}`}>
                      {c.severity} Risk
                    </span>
                  </div>

                  {/* Category + Description */}
                  <div>
                    <p className="text-xs font-semibold text-foreground/70 mb-0.5">{c.category}</p>
                    <p className="text-sm text-foreground leading-relaxed">{c.description}</p>
                  </div>

                  {/* Location + Date */}
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {c.location}
                    </span>
                    <span className="ml-auto">{new Date(c.timestamp).toLocaleDateString()}</span>
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-1.5 pt-2 border-t border-border/30">
                    {(['Solved', 'Unsolved', 'On Process'] as const).map((status) => {
                      const active = c.status === status;
                      const cfg = status === 'Solved'
                        ? { emoji: '✅', activeClass: 'bg-success text-success-foreground', inactiveClass: 'text-success border-success/20 hover:bg-success/10' }
                        : status === 'Unsolved'
                        ? { emoji: '❌', activeClass: 'bg-destructive text-destructive-foreground', inactiveClass: 'text-destructive border-destructive/20 hover:bg-destructive/10' }
                        : { emoji: '⏳', activeClass: 'bg-warning text-warning-foreground', inactiveClass: 'text-warning border-warning/20 hover:bg-warning/10' };
                      return (
                        <Button
                          key={status}
                          size="sm"
                          variant={active ? 'default' : 'outline'}
                          className={`text-[11px] flex-1 h-8 ${active ? cfg.activeClass : cfg.inactiveClass}`}
                          onClick={() => updateStatus(c.id, status)}
                        >
                          {cfg.emoji} {status === 'On Process' ? 'Process' : status}
                        </Button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
