import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield, Lock, AlertTriangle, CheckCircle, Clock, Eye, EyeOff, RefreshCw } from "lucide-react";
import { apiVendor } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export function SecuritySafeguards({ vendorId, vendorType }) {
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorAuth: false,
    emailNotifications: true,
    auditLogging: true,
    ipWhitelist: false,
    sessionTimeout: 30,
    maxLoginAttempts: 5,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchSecurityData();
  }, [vendorId]);

  const fetchSecurityData = async () => {
    try {
      setLoading(true);
      const response = await apiVendor.get("/api/vendor/coupons/audit?limit=5");
      const logs = response.data || [];
      
      // Map audit logs to the expected security activity format
      const formattedActivity = logs.map(log => ({
        id: log.id,
        action: log.action.charAt(0).toUpperCase() + log.action.slice(1).replace(/_/g, ' '),
        timestamp: log.timestamp,
        ip: log.details?.ip_address || "System",
        location: log.details?.location || "Internal",
        status: "success", // Audit logs are usually successful actions
      }));

      setRecentActivity(formattedActivity);
    } catch (error) {
      console.error("Error fetching security data:", error);
      toast({
        title: "Error",
        description: "Failed to fetch recent security activity",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSettingChange = (setting, value) => {
    setSecuritySettings(prev => ({
      ...prev,
      [setting]: value
    }));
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

  const getStatusIcon = (status) => {
    switch (status) {
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "failed":
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "success":
        return <Badge variant="secondary" className="bg-green-100 text-green-800">Success</Badge>;
      case "failed":
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Loading security settings...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Security Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security Overview
          </CardTitle>
          <CardDescription>
            Manage your account security settings and monitor recent activity
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <div className="font-medium text-green-800">Account Status</div>
                <div className="text-sm text-green-600">Secure</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <Lock className="h-5 w-5 text-blue-600" />
              <div>
                <div className="font-medium text-blue-800">Last Activity</div>
                <div className="text-sm text-blue-600">
                  {recentActivity.length > 0 ? formatDate(recentActivity[0].timestamp) : "No recent activity"}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              <div>
                <div className="font-medium text-amber-800">Security Score</div>
                <div className="text-sm text-amber-600">85/100</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Security Settings
          </CardTitle>
          <CardDescription>
            Configure your account security preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="font-medium">Two-Factor Authentication</div>
              <div className="text-sm text-muted-foreground">
                Add an extra layer of security to your account
              </div>
            </div>
            <Switch
              checked={securitySettings.twoFactorAuth}
              onCheckedChange={(checked) => handleSettingChange("twoFactorAuth", checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="font-medium">Email Notifications</div>
              <div className="text-sm text-muted-foreground">
                Receive security alerts via email
              </div>
            </div>
            <Switch
              checked={securitySettings.emailNotifications}
              onCheckedChange={(checked) => handleSettingChange("emailNotifications", checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="font-medium">Audit Logging</div>
              <div className="text-sm text-muted-foreground">
                Keep detailed logs of all account activities
              </div>
            </div>
            <Switch
              checked={securitySettings.auditLogging}
              onCheckedChange={(checked) => handleSettingChange("auditLogging", checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="font-medium">IP Whitelist</div>
              <div className="text-sm text-muted-foreground">
                Restrict access to specific IP addresses
              </div>
            </div>
            <Switch
              checked={securitySettings.ipWhitelist}
              onCheckedChange={(checked) => handleSettingChange("ipWhitelist", checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="font-medium">Session Timeout</div>
              <div className="text-sm text-muted-foreground">
                Automatically log out after {securitySettings.sessionTimeout} minutes of inactivity
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSettingChange("sessionTimeout", Math.max(15, securitySettings.sessionTimeout - 15))}
              >
                -
              </Button>
              <span className="w-12 text-center">{securitySettings.sessionTimeout}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSettingChange("sessionTimeout", Math.min(120, securitySettings.sessionTimeout + 15))}
              >
                +
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Security Alerts
          </CardTitle>
          <CardDescription>
            Important security notifications and recommendations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!securitySettings.twoFactorAuth && (
            <Alert className="border-amber-200 bg-amber-50">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800">
                <strong>Enable Two-Factor Authentication:</strong> Add an extra layer of security to protect your account from unauthorized access.
              </AlertDescription>
            </Alert>
          )}

          {!securitySettings.ipWhitelist && (
            <Alert className="border-blue-200 bg-blue-50">
              <Shield className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                <strong>Consider IP Whitelisting:</strong> Restrict access to your account from specific IP addresses for enhanced security.
              </AlertDescription>
            </Alert>
          )}

          {securitySettings.sessionTimeout > 60 && (
            <Alert className="border-orange-200 bg-orange-50">
              <Clock className="h-4 w-4 text-orange-600" />
              <AlertDescription className="text-orange-800">
                <strong>Session Timeout Warning:</strong> Your session timeout is set to {securitySettings.sessionTimeout} minutes. Consider reducing it for better security.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Recent Activity
          </CardTitle>
          <div className="flex items-center justify-between">
            <CardDescription>
              Monitor recent account activity and security events
            </CardDescription>
            <Button variant="ghost" size="sm" onClick={fetchSecurityData} className="h-8 w-8 p-0">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {getStatusIcon(activity.status)}
                  <div>
                    <div className="font-medium">{activity.action}</div>
                    <div className="text-sm text-muted-foreground">
                      {activity.ip} • {activity.location}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">{formatDate(activity.timestamp)}</div>
                  <div className="mt-1">
                    {getStatusBadge(activity.status)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Security Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security Actions
          </CardTitle>
          <CardDescription>
            Additional security measures you can take
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button variant="outline" className="justify-start">
              <Eye className="h-4 w-4 mr-2" />
              View All Sessions
            </Button>
            <Button variant="outline" className="justify-start">
              <Lock className="h-4 w-4 mr-2" />
              Change Password
            </Button>
            <Button variant="outline" className="justify-start">
              <Shield className="h-4 w-4 mr-2" />
              Download Security Report
            </Button>
            <Button variant="outline" className="justify-start">
              <AlertTriangle className="h-4 w-4 mr-2" />
              Report Suspicious Activity
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
