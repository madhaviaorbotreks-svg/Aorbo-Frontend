import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminSystem = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">System Management</h1>
            <Card>
                <CardHeader>
                    <CardTitle>System Settings</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        System management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminSystem;
