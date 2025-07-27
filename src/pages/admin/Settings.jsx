import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminSettings = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Settings</h1>
            <Card>
                <CardHeader>
                    <CardTitle>System Settings</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Settings management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminSettings;
