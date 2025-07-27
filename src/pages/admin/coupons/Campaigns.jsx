import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminCouponCampaigns = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Coupon Campaigns</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Campaign Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Coupon campaign management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminCouponCampaigns;
