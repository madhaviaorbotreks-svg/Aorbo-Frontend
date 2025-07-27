import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminFinanceTax = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Tax Management</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Tax Overview</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Tax management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminFinanceTax;
