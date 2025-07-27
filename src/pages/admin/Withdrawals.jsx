import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminWithdrawals = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Withdrawals</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Withdrawal Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Withdrawal management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminWithdrawals;
