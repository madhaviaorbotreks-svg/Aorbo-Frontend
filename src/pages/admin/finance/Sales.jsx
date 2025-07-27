import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminFinanceSales = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Sales Management</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Sales Overview</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Sales management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminFinanceSales;
