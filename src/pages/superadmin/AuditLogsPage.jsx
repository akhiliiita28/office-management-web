import React, { useState, useEffect } from 'react';
import { ShieldAlert, Search, Download, Loader2, Eye } from 'lucide-react';
import { useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

export default function AuditLogsPage() {
  const { token } = useSelector((state) => state.auth);
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await axiosInstance.get(API_PATHS.SUPER_ADMIN.GET_LOGS);
        setLogs(res.data.data.logs);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load audit logs");
      } finally {
        setIsLoading(false);
      }
    };
    fetchLogs();
  }, [token]);

  const filteredLogs = logs.filter(l => 
    l.action.toLowerCase().includes(search.toLowerCase()) || 
    l.entity_type.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Super Admin Audit Logs</h1>
          <p className="text-sm text-muted-foreground mt-2">Immutable record of all platform-level administrative actions.</p>
        </div>
        <Button variant="outline" className="gap-2"><Download className="w-4 h-4" /> Export Logs</Button>
      </div>

      <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-amber-50 border border-amber-200">
        <ShieldAlert className="w-5 h-5 text-amber-700 flex-shrink-0" />
        <div>
          <span className="text-sm font-semibold text-amber-900">Highest Security Clearance</span>
          <p className="text-xs text-amber-700 font-mono">These logs track actions performed by Super Admins (Org creation, suspensions, global template edits).</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3 border-b border-border">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search by action or module..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                {["Timestamp", "Actor", "Action", "Module / Entity", "IP Address"].map(h => (
                  <TableHead key={h} className="text-[10px] font-mono tracking-wider">{h.toUpperCase()}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-10 text-muted-foreground">No audit events recorded yet.</TableCell></TableRow>
              ) : (
                filteredLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="text-xs text-muted-foreground font-mono">
                      {new Date(log.created_at).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-foreground">{log.actor?.first_name} {log.actor?.last_name}</div>
                      <div className="text-[10px] font-mono text-muted-foreground">{log.actor?.user_type}</div>
                    </TableCell>
                    <TableCell className="text-sm font-medium text-foreground">{log.action}</TableCell>
                    <TableCell>
                      <span className="bg-secondary border border-border px-2 py-1 rounded text-xs font-mono">{log.entity_type}</span>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground font-mono">{log.ip_address || 'System'}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}