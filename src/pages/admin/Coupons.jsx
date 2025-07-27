import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminCoupons = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Coupons</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Coupon Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Coupon management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminCoupons;
