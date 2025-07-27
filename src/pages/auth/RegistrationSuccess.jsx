import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const RegistrationSuccess = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Registration Successful</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Welcome!</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Your registration was successful. Please check your
                        email for verification.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default RegistrationSuccess;
