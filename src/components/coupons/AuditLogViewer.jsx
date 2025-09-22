import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, Search, Calendar, Activity, AlertTriangle, CheckCircle, XCircle, RefreshCw } from "lucide-react";
import { apiVendor } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export function AuditLogViewer({ vendorId }) {
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [totalCount, setTotalCount] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    fetchAuditLogs();
  }, [vendorId, actionFilter, dateFilter]);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      
      const params = new URLSearchParams({
        action: actionFilter,
        limit: 50,
        offset: 0,
        _t: Date.now() // Cache busting parameter
      });

      if (dateFilter !== "all") {
        const now = new Date();
        let startDate;
        
        switch (dateFilter) {
          case "today":
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            break;
          case "week":
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
          case "month":
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            break;
          default:
            startDate = null;
        }
        
        if (startDate) {
          params.append('startDate', startDate.toISOString());
        }
      }

      const response = await apiVendor.get(`/api/vendor/coupons/audit?${params.toString()}`);
      
      console.log("Audit logs API response:", response);
      console.log("Audit logs data (array):", response.data);
      console.log("Total count:", response.total);
      
      const auditLogsData = response.data || [];
      const totalCountData = response.total || 0;
      
      console.log("Setting audit logs:", auditLogsData);
      console.log("Setting total count:", totalCountData);
      
      setAuditLogs(auditLogsData);
      setTotalCount(totalCountData);
    } catch (error) {
      console.error("Error fetching audit logs:", error);
      toast({
        title: "Error",
        description: "Failed to fetch audit logs",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getActionIcon = (action) => {
    switch (action) {
      case "assign":
        return <CheckCircle className="h-4 w-4 text-accent" />;
      case "unassign":
        return <XCircle className="h-4 w-4 text-destructive" />;
      case "reassign":
        return <Activity className="h-4 w-4 text-primary" />;
      case "create":
        return <CheckCircle className="h-4 w-4 text-secondary" />;
      case "update":
        return <Activity className="h-4 w-4 text-blue-500" />;
      case "delete":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "expire":
        return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      case "approve":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "reject":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "applied":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "status_change":
        return <Activity className="h-4 w-4 text-purple-500" />;
      default:
        return <Activity className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getActionBadge = (action) => {
    const variants = {
      assign: "secondary",
      unassign: "destructive",
      reassign: "default",
      create: "secondary",
      update: "outline",
      delete: "destructive",
      expire: "outline",
      approve: "default",
      reject: "destructive",
      applied: "default",
      status_change: "outline",
    };

    return (
      <Badge variant={variants[action] || "outline"} className="capitalize">
        {action}
      </Badge>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDetails = (details) => {
    if (!details) return "No additional details";
    
    // If details is already a string (from backend), return it
    if (typeof details === 'string') {
      return details;
    }

    // If details is an object, format it
    const entries = Object.entries(details);
    return (
      entries
        .map(([key, value]) => `${key.replace(/_/g, " ")}: ${value}`)
        .join(", ")
        .substring(0, 100) + (JSON.stringify(details).length > 100 ? "..." : "")
    );
  };

  const filteredLogs = auditLogs.filter((log) => {
    const matchesSearch =
      searchTerm === "" ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      formatDetails(log.details).toLowerCase().includes(searchTerm.toLowerCase());

    return matchesSearch;
  });

  // Debug logging
  console.log("Current auditLogs state:", auditLogs);
  console.log("Current totalCount state:", totalCount);
  console.log("Filtered logs:", filteredLogs);


  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-32">
            <div className="text-muted-foreground">Loading audit logs...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Audit Log
        </CardTitle>
        <CardDescription>
          Complete history of all coupon-related actions performed on your account. All actions are logged for security
          and compliance.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search audit logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <Select value={actionFilter} onValueChange={setActionFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Filter by action" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Actions</SelectItem>
              <SelectItem value="assign">Assign</SelectItem>
              <SelectItem value="unassign">Unassign</SelectItem>
              <SelectItem value="reassign">Reassign</SelectItem>
              <SelectItem value="create">Create</SelectItem>
              <SelectItem value="update">Update</SelectItem>
              <SelectItem value="delete">Delete</SelectItem>
              <SelectItem value="expire">Expire</SelectItem>
              <SelectItem value="approve">Approve</SelectItem>
              <SelectItem value="reject">Reject</SelectItem>
              <SelectItem value="applied">Applied</SelectItem>
              <SelectItem value="status_change">Status Change</SelectItem>
            </SelectContent>
          </Select>
          <Select value={dateFilter} onValueChange={setDateFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Filter by date" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">Last Week</SelectItem>
              <SelectItem value="month">Last Month</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Results Summary */}
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Showing {filteredLogs.length} of {totalCount} entries
          </span>
          <Button variant="outline" size="sm" onClick={fetchAuditLogs} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* Audit Log Table */}
        {filteredLogs.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {auditLogs.length === 0 ? "No audit logs found" : "No logs match your current filters"}
          </div>
        ) : (
          <div className="rounded-md border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="border-border">
                  <TableHead className="text-card-foreground">Action</TableHead>
                  <TableHead className="text-card-foreground">Details</TableHead>
                  <TableHead className="text-card-foreground">Timestamp</TableHead>
                  <TableHead className="text-card-foreground">Trek ID</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.map((log) => (
                  <TableRow key={log.id} className="border-border">
                    <TableCell className="text-card-foreground">
                      <div className="flex items-center gap-2">
                        {getActionIcon(log.action)}
                        {getActionBadge(log.action)}
                      </div>
                    </TableCell>
                    <TableCell className="text-card-foreground">
                      <div className="max-w-md">
                        <div className="text-sm" title={formatDetails(log.details)}>
                          {formatDetails(log.details)}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-card-foreground">
                      <div className="flex items-center gap-1 text-sm">
                        <Calendar className="h-3 w-3 text-muted-foreground" />
                        <span>{formatDate(log.timestamp)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-card-foreground">
                      {log.trek_id ? (
                        <div className="flex flex-col gap-1">
                          <Badge variant="outline" className="font-mono text-xs w-fit">
                            {log.trek_id}
                          </Badge>
                          {log.trek && (
                            <span className="text-xs text-muted-foreground">
                              {log.trek.title || log.trek.name}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-sm">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
