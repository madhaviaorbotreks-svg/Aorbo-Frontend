import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminFinanceSettlements = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Settlements</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Settlement Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Settlement management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminFinanceSettlements;
