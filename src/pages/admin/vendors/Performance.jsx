import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminVendorPerformance = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Vendor Performance</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Performance Monitoring</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Vendor performance monitoring coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminVendorPerformance;
