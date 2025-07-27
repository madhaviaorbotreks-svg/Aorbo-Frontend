import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminSupportComplaints = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Support Complaints</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Complaint Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Complaint management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminSupportComplaints;
