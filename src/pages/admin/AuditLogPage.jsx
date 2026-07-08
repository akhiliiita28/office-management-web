import React, { useState, useEffect } from "react";
import { Search, Download, Filter, Calendar, Shield, Settings, FileText, Activity, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

const TYPE_COLORS = {
  Request: "bg-amber-100 text-amber-700 border-amber-200",
  System: "bg-slate-100 text-slate-700 border-slate-200",
};

export function AuditLogPage() {
  const { token } = useSelector((state) => state.auth);
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await axiosInstance.get(API_PATHS.ORG_ADMIN.GET_AUDIT_LOGS);
        setLogs(res.data.data.logs);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load audit logs");
      } finally {
        setIsLoading(false);
      }
    };
    fetchLogs();
  }, [token]);

  // APPLY FILTERS (Including the wired up Date logic)
  const filtered = logs.filter(e => {
    const matchSearch = e.user.toLowerCase().includes(search.toLowerCase()) || e.action.toLowerCase().includes(search.toLowerCase());
    
    // Date Filtering Logic
    const logDate = new Date(e.timestamp);
    const from = dateFrom ? new Date(dateFrom) : null;
    const to = dateTo ? new Date(dateTo) : null;
    if (to) to.setHours(23, 59, 59, 999); // Set to end of the day

    const matchDate = (!from || logDate >= from) && (!to || logDate <= to);

    return matchSearch && matchDate;
  });

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Audit Logs</h1>
          <p className="text-muted-foreground">Immutable record of all system activities</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs font-medium text-muted-foreground font-mono tracking-widest">TOTAL LOGS</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-foreground">{logs.length}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs font-medium text-muted-foreground font-mono tracking-widest">REQUEST EVENTS</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-amber-600">{logs.filter(l => l.actionType === 'Request').length}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-xs font-medium text-muted-foreground font-mono tracking-widest">FILTERED RESULTS</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-blue-600">{filtered.length}</div></CardContent></Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative w-64">
          <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search user or action..." />
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <span className="text-xs text-muted-foreground font-mono">FROM</span>
          <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-auto text-sm" />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground font-mono">TO</span>
          <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-auto text-sm" />
        </div>
        <div className="ml-auto">
          <Button variant="outline" className="gap-2"><Download className="w-4 h-4" /> Export CSV</Button>
        </div>
      </div>

      <div className="border rounded-md bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              {["Timestamp", "User", "Email", "Action", "Type", "Entity ID", "IP Address"].map(h => (
                <TableHead key={h} className="text-xs font-mono tracking-wider">{h.toUpperCase()}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No audit entries match filters</TableCell></TableRow>
            ) : (
              filtered.map((entry) => (
                <TableRow key={entry.id} className="hover:bg-muted/50 transition-colors">
                  <TableCell className="text-xs font-mono text-muted-foreground">{new Date(entry.timestamp).toLocaleString()}</TableCell>
                  <TableCell className="text-xs font-mono text-foreground">{entry.user}</TableCell>
                  <TableCell className="text-xs font-mono text-muted-foreground">{entry.email}</TableCell>
                  <TableCell className="text-xs font-mono text-foreground font-medium">{entry.action}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-[10px] font-mono ${TYPE_COLORS[entry.actionType] || "bg-slate-100 text-slate-700"}`}>
                      {entry.actionType}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs font-mono text-muted-foreground">{entry.entityId}</TableCell>
                  <TableCell className="text-xs font-mono text-muted-foreground">{entry.ip}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}