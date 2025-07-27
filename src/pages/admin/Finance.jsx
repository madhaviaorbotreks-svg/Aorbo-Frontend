import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminFinance = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Finance Management</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Financial Overview</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Finance management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminFinance;
