import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const VendorReports = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Reports</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Report Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Report management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default VendorReports;
