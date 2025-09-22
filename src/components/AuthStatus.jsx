import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { isAuthenticated } from "@/services/bookingService";
import { LogIn, LogOut, User } from "lucide-react";

export default function AuthStatus() {
    const [isLoggedIn, setIsLoggedIn] = React.useState(false);
    const [token, setToken] = React.useState(null);

    React.useEffect(() => {
        const checkAuth = () => {
            const loggedIn = isAuthenticated();
            const authToken = localStorage.getItem("aorboToken");
            setIsLoggedIn(loggedIn);
            setToken(authToken);
        };

        checkAuth();

        // Check auth status every 5 seconds
        const interval = setInterval(checkAuth, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleLogin = () => {
        // Redirect to login page
        window.location.href = "/vendor/login";
    };

    const handleLogout = () => {
        localStorage.removeItem("aorboToken");
        localStorage.removeItem("aorboUser");
        window.location.reload();
    };

    return (
        <Card className="mb-4">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Authentication Status
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">Status:</span>
                            <Badge
                                variant={isLoggedIn ? "default" : "destructive"}
                            >
                                {isLoggedIn ? "Logged In" : "Not Logged In"}
                            </Badge>
                        </div>

                        {token && (
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-medium">
                                    Token:
                                </span>
                                <code className="text-xs bg-muted px-2 py-1 rounded">
                                    {token.substring(0, 20)}...
                                </code>
                            </div>
                        )}
                    </div>

                    <div className="flex gap-2">
                        {!isLoggedIn ? (
                            <Button onClick={handleLogin} size="sm">
                                <LogIn className="h-4 w-4 mr-2" />
                                Login
                            </Button>
                        ) : (
                            <Button
                                onClick={handleLogout}
                                variant="outline"
                                size="sm"
                            >
                                <LogOut className="h-4 w-4 mr-2" />
                                Logout
                            </Button>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
