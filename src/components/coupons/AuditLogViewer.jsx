import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, Search, Calendar, Activity, AlertTriangle, CheckCircle, XCircle } from "lucide-react";

export function AuditLogViewer({ vendorId }) {
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  useEffect(() => {
    fetchAuditLogs();
  }, [vendorId]);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      // Mock data - replace with actual API call
      const mockLogs = [
        {
          id: 1,
          vendor_id: vendorId,
          coupon_id: 1,
          trek_id: 1,
          action: "assign",
          details: { coupon_code: "MOUNTAIN50", trek_name: "Himalayan Base Camp Trek" },
          performed_at: "2025-01-15T10:30:00Z",
          ip_address: "192.168.1.1",
          user_agent: "Mozilla/5.0...",
        },
        {
          id: 2,
          vendor_id: vendorId,
          coupon_id: 2,
          trek_id: null,
          action: "unassign",
          details: { coupon_code: "ALPINE30", previous_trek: "Annapurna Circuit Trek" },
          performed_at: "2025-01-14T14:15:00Z",
          ip_address: "192.168.1.1",
          user_agent: "Mozilla/5.0...",
        },
        {
          id: 3,
          vendor_id: vendorId,
          coupon_id: 3,
          trek_id: 2,
          action: "reassign",
          details: { coupon_code: "SUMMER20", from_trek: "Everest Base Camp", to_trek: "Annapurna Circuit" },
          performed_at: "2025-01-13T09:45:00Z",
          ip_address: "192.168.1.1",
          user_agent: "Mozilla/5.0...",
        },
        {
          id: 4,
          vendor_id: vendorId,
          coupon_id: 4,
          trek_id: null,
          action: "create",
          details: { coupon_code: "WINTER15", discount_type: "percentage", discount_value: 15 },
          performed_at: "2025-01-12T16:20:00Z",
          ip_address: "192.168.1.1",
          user_agent: "Mozilla/5.0...",
        },
        {
          id: 5,
          vendor_id: vendorId,
          coupon_id: 5,
          trek_id: null,
          action: "expire",
          details: { coupon_code: "SPRING25", expired_at: "2025-01-10T23:59:59Z" },
          performed_at: "2025-01-10T23:59:59Z",
          ip_address: "192.168.1.1",
          user_agent: "Mozilla/5.0...",
        },
      ];
      setAuditLogs(mockLogs);
    } catch (error) {
      console.error("Error fetching audit logs:", error);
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
      case "expire":
        return <AlertTriangle className="h-4 w-4 text-amber-500" />;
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
      expire: "outline",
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

    const matchesAction = actionFilter === "all" || log.action === actionFilter;

    const matchesDate = (() => {
      if (dateFilter === "all") return true;
      const logDate = new Date(log.performed_at);
      const now = new Date();
      const daysDiff = Math.floor((now.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));

      switch (dateFilter) {
        case "today":
          return daysDiff === 0;
        case "week":
          return daysDiff <= 7;
        case "month":
          return daysDiff <= 30;
        default:
          return true;
      }
    })();

    return matchesSearch && matchesAction && matchesDate;
  });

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
              <SelectItem value="expire">Expire</SelectItem>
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
            Showing {filteredLogs.length} of {auditLogs.length} entries
          </span>
          <Button variant="outline" size="sm" onClick={fetchAuditLogs}>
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
                  <TableHead className="text-card-foreground">Coupon ID</TableHead>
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
                        <span>{formatDate(log.performed_at)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-card-foreground">
                      {log.coupon_id ? (
                        <Badge variant="outline" className="font-mono text-xs">
                          {log.coupon_id}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground text-sm">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-card-foreground">
                      {log.trek_id ? (
                        <Badge variant="outline" className="font-mono text-xs">
                          {log.trek_id}
                        </Badge>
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
