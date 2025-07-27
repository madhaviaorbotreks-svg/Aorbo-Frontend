import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminSystemMaintenance = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">System Maintenance</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Maintenance Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        System maintenance coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminSystemMaintenance;
