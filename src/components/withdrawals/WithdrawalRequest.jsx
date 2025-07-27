import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const WithdrawalRequest = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Withdrawal Request</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Request Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Withdrawal request management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default WithdrawalRequest;
