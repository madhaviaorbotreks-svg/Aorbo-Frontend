import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const VendorMessages = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Messages</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Message Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Message management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default VendorMessages;
