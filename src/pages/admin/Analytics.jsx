import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminAnalytics = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Analytics</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Analytics Dashboard</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Analytics dashboard coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminAnalytics;
