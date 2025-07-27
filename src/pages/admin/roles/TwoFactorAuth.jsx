import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminRoles2FA = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">
                Two-Factor Authentication
            </h1>
            <Card>
                <CardHeader>
                    <CardTitle>2FA Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Two-factor authentication management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminRoles2FA;
