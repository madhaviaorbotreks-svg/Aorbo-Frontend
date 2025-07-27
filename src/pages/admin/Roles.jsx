import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminRoles = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Roles & Permissions</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Role Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Role management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminRoles;
