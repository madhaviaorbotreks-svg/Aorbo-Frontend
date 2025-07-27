import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminBookingReconciliation = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Reconciliation Reports</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Payment Reconciliation</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Reconciliation reports coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminBookingReconciliation;
