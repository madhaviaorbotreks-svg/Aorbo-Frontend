import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    HelpCircle,
    MessageSquare,
    Phone,
    Mail,
    Clock,
    FileText,
    Search,
    ChevronRight,
    ExternalLink,
    BookOpen,
    Users,
    Settings,
    CreditCard,
    Calendar,
    MapPin,
} from "lucide-react";
import { toast } from "sonner";
import { apiOmniFAQ } from "../../lib/omniFAQService";
import SupportModal from "./SupportModal";

// FAQ Data
const faqData = {
    general: [
        {
            question: "How do I create a new trek?",
            answer: "Navigate to Trek Management → Add New Trek. Fill in all required details including trek information, dates, pricing, and upload images. Review and submit for approval.",
        },
        {
            question: "How do I manage my bookings?",
            answer: "Go to Bookings & Customers section to view all bookings, update status, manage customer information, and track payments.",
        },
        {
            question: "How do I update my profile information?",
            answer: "Go to Settings → Profile to update your personal information, contact details, and business information.",
        },
        {
            question: "How do I withdraw my earnings?",
            answer: "Navigate to Settings → Withdrawals to request withdrawals. Ensure your bank details are updated in your profile.",
        },
    ],
    technical: [
        {
            question: "I can't upload trek images. What should I do?",
            answer: "Ensure images are in JPG, PNG, or WebP format and under 5MB each. Try refreshing the page or clearing your browser cache.",
        },
        {
            question: "The system is slow. What can I do?",
            answer: "Check your internet connection, clear browser cache, or try using a different browser. Contact support if the issue persists.",
        },
        {
            question: "How do I reset my password?",
            answer: "Click on 'Forgot Password' on the login page. You'll receive a reset link via email. Follow the instructions to set a new password.",
        },
        {
            question: "Can I use the platform on mobile devices?",
            answer: "Yes, the platform is fully responsive and works on all devices including smartphones and tablets.",
        },
    ],
    payments: [
        {
            question: "When do I receive payments for bookings?",
            answer: "Payments are processed within 3-5 business days after the trek completion, minus platform fees and any refunds.",
        },
        {
            question: "What are the platform fees?",
            answer: "Platform fees are 10% of the booking amount. This covers payment processing, customer support, and platform maintenance.",
        },
        {
            question: "How do I update my bank details?",
            answer: "Go to Settings → Profile → Edit Details to update your bank account information for withdrawals.",
        },
        {
            question: "What payment methods do customers use?",
            answer: "Customers can pay via credit/debit cards, UPI, net banking, and digital wallets like Paytm and PhonePe.",
        },
    ],
    bookings: [
        {
            question: "How do I manage slot availability?",
            answer: "Use the Slot & Date Management section to set available dates, block unavailable dates, and manage capacity for each trek.",
        },
        {
            question: "Can I cancel a booking?",
            answer: "Yes, you can cancel bookings through the Bookings section. Note that cancellation policies apply and may affect your ratings.",
        },
        {
            question: "How do I handle customer complaints?",
            answer: "Address complaints promptly through the Reviews & Feedback section. Contact support if you need assistance resolving issues.",
        },
        {
            question: "What if a customer doesn't show up?",
            answer: "Mark the booking as 'No Show' in the Bookings section. This helps maintain accurate records and may affect refund policies.",
        },
    ],
};

// Support Categories
const supportCategories = [
    {
        title: "General Support",
        description: "General questions about using the platform",
        icon: HelpCircle,
        color: "bg-blue-100 text-blue-600",
        link: "#general",
    },
    {
        title: "Technical Issues",
        description: "Problems with the website or app",
        icon: Settings,
        color: "bg-orange-100 text-orange-600",
        link: "#technical",
    },
    {
        title: "Payment & Billing",
        description: "Questions about payments and withdrawals",
        icon: CreditCard,
        color: "bg-green-100 text-green-600",
        link: "#payments",
    },
    {
        title: "Booking Management",
        description: "Help with managing bookings and customers",
        icon: Calendar,
        color: "bg-purple-100 text-purple-600",
        link: "#bookings",
    },
];

const Support = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [contactForm, setContactForm] = useState({
        name: "",
        email: "",
        subject: "",
        message: "",
    });
    const [faqData, setFaqData] = useState({});
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('');
    const [error, setError] = useState(null);
    const [showSupportModal, setShowSupportModal] = useState(false);
    const [supportSource, setSupportSource] = useState  ('email');
    const handleCardClick = (source) => {
        setSupportSource(source);
        setShowSupportModal(true);
    };
    const handleSubmitTicket = async (formData) => {
        const payload = {
            ...formData,
            source: supportSource,
        };

        // await createSupportTicket(payload); 
    };
    useEffect(() => {
        fetchFAQData();
    }, []);

    const fetchFAQData = async () => {
        try {
            setLoading(true);
            setError(null);

            // Fetch categories first
            const catResponse = await apiOmniFAQ.categoryList();
            if (catResponse?.success) {
                setCategories(catResponse.data);
                setActiveTab(catResponse.data[0]?.name || '');
            }

            // Fetch FAQs
            const faqResponse = await apiOmniFAQ.faqList();
            if (faqResponse?.success) {
                // Group FAQs by category name
                const groupedData = faqResponse.data.reduce((acc, faq) => {
                    if (faq.role_type === 'vendor' && faq.status === 'LIVE') {
                        const categoryName = faq.category?.name || 'General';
                        if (!acc[categoryName]) {
                            acc[categoryName] = [];
                        }
                        // Filter only LIVE status FAQs
                        acc[categoryName].push({
                            question: faq.question,
                            answer: faq.answer
                        });
                    }
                    return acc;
                }, {});

                setFaqData(groupedData);
            }
        } catch (err) {
            console.error('Error fetching FAQ data:', err);
            setError('Failed to load FAQs');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-lg">Loading FAQs...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center py-12 text-red-500">
                {error}
            </div>
        );
    }
    const handleContactSubmit = async (e) => {
        e.preventDefault();

        if (
            !contactForm.name ||
            !contactForm.email ||
            !contactForm.subject ||
            !contactForm.message
        ) {
            toast.error("Please fill in all fields");
            return;
        }

        try {
            // Simulate API call
            await new Promise((resolve) => setTimeout(resolve, 1000));
            toast.success(
                "Your message has been sent successfully. We'll get back to you within 24 hours."
            );
            setContactForm({ name: "", email: "", subject: "", message: "" });
        } catch (error) {
            toast.error("Failed to send message. Please try again.");
        }
    };

    const filteredFAQs = Object.entries(faqData).reduce(
        (acc, [category, faqs]) => {
            const filtered = faqs.filter(
                (faq) =>
                    faq.question
                        .toLowerCase()
                        .includes(searchTerm.toLowerCase()) ||
                    faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
            );
            if (filtered.length > 0) {
                acc[category] = filtered;
            }
            return acc;
        },
        {}
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Support & FAQs
                    </h1>
                    <p className="text-muted-foreground">
                        Get help and find answers to common questions.
                    </p>
                </div>
            </div>

            {/* Quick Contact Info */}
            <div className="grid gap-4 md:grid-cols-3">
                {/* <Card className="shadow-md">
                    <CardContent className="p-6">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <Phone className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="font-medium">Phone Support</p>
                                <p className="text-sm text-muted-foreground">
                                    +91 98765 43210
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Mon-Fri, 9AM-6PM
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card> */}

                <Card className="shadow-md cursor-pointer hover:shadow-lg transition-all" onClick={() => handleCardClick('email')}>
                    <CardContent className="p-6">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <Mail className="h-5 w-5 text-green-600" />
                            </div>
                            <div>
                                <p className="font-medium">Email Support</p>
                                <p className="text-sm text-muted-foreground">
                                    support@aorbo.com
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    24/7 Response
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="shadow-md cursor-pointer hover:shadow-lg transition-all" onClick={() => handleCardClick('livechat')}>
                    <CardContent className="p-6">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <MessageSquare className="h-5 w-5 text-purple-600" />
                            </div>
                            <div>
                                <p className="font-medium">Live Chat</p>
                                <p className="text-sm text-muted-foreground">
                                    Available 24/7
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Instant Support
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Support Categories */}
            <Card className="shadow-md">
                <CardHeader>
                    <CardTitle>How can we help you?</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        {supportCategories.map((category, index) => (
                            <div
                                key={index}
                                className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                            >
                                <div className="flex items-center space-x-3">
                                    <div
                                        className={`p-2 rounded-lg ${category.color}`}
                                    >
                                        <category.icon className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-medium">
                                            {category.title}
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                            {category.description}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Search and FAQs */}
            <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <Card className="shadow-md">
                        <CardHeader>
                            <CardTitle>Frequently Asked Questions</CardTitle>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search FAQs..."
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    className="pl-9"
                                />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                                <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
                                    {categories.map((category) => (
                                        <TabsTrigger
                                            key={category.id}
                                            value={category.name}
                                            className="capitalize"
                                        >
                                            {category.name}
                                        </TabsTrigger>
                                    ))}
                                </TabsList>

                                {Object.entries(faqData).map(([category, faqs]) => (
                                    <TabsContent
                                        key={category}
                                        value={category}
                                        className="mt-4"
                                    >
                                        <Accordion
                                            type="single"
                                            collapsible
                                            className="w-full"
                                        >
                                            {faqs.map((faq, index) => (
                                                <AccordionItem
                                                    key={`${category}-${index}`}
                                                    value={`${category}-item-${index}`}
                                                >
                                                    <AccordionTrigger className="text-left">
                                                        {faq.question}
                                                    </AccordionTrigger>
                                                    <AccordionContent className="text-muted-foreground">
                                                        {faq.answer}
                                                    </AccordionContent>
                                                </AccordionItem>
                                            ))}
                                            {faqs.length === 0 && (
                                                <div className="text-muted-foreground py-8 text-center">
                                                    No FAQs available for this category
                                                </div>
                                            )}
                                        </Accordion>
                                    </TabsContent>
                                ))}
                            </Tabs>
                        </CardContent>
                    </Card>
                </div>

                {/* Contact Form */}
                <div className="lg:col-span-1">
                    <Card className="shadow-md">
                        <CardHeader>
                            <CardTitle>Contact Support</CardTitle>
                            <CardContent className="p-0">
                                <Alert>
                                    <HelpCircle className="h-4 w-4" />
                                    <AlertTitle>Need Help?</AlertTitle>
                                    <AlertDescription>
                                        Can't find what you're looking for? Send
                                        us a message and we'll get back to you
                                        within 24 hours.
                                    </AlertDescription>
                                </Alert>
                            </CardContent>
                        </CardHeader>
                        <CardContent>
                            <form
                                onSubmit={handleContactSubmit}
                                className="space-y-4"
                            >
                                <div className="space-y-2">
                                    <Label htmlFor="name">Name</Label>
                                    <Input
                                        id="name"
                                        value={contactForm.name}
                                        onChange={(e) =>
                                            setContactForm({
                                                ...contactForm,
                                                name: e.target.value,
                                            })
                                        }
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={contactForm.email}
                                        onChange={(e) =>
                                            setContactForm({
                                                ...contactForm,
                                                email: e.target.value,
                                            })
                                        }
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="subject">Subject</Label>
                                    <Input
                                        id="subject"
                                        value={contactForm.subject}
                                        onChange={(e) =>
                                            setContactForm({
                                                ...contactForm,
                                                subject: e.target.value,
                                            })
                                        }
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="message">Message</Label>
                                    <Textarea
                                        id="message"
                                        rows={4}
                                        value={contactForm.message}
                                        onChange={(e) =>
                                            setContactForm({
                                                ...contactForm,
                                                message: e.target.value,
                                            })
                                        }
                                        required
                                    />
                                </div>
                                <Button type="submit" className="w-full">
                                    Send Message
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Quick Links */}
                    <Card className="shadow-md mt-6">
                        <CardHeader>
                            <CardTitle>Quick Links</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                <a
                                    href="#"
                                    className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted transition-colors"
                                >
                                    <div className="flex items-center space-x-3">
                                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">
                                            User Guide
                                        </span>
                                    </div>
                                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                                </a>
                                <a
                                    href="#"
                                    className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted transition-colors"
                                >
                                    <div className="flex items-center space-x-3">
                                        <FileText className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">
                                            API Documentation
                                        </span>
                                    </div>
                                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                                </a>
                                <a
                                    href="#"
                                    className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted transition-colors"
                                >
                                    <div className="flex items-center space-x-3">
                                        <Users className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">
                                            Community Forum
                                        </span>
                                    </div>
                                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                                </a>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* System Status */}
            <Card className="shadow-md">
                <CardHeader>
                    <CardTitle>System Status</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="flex items-center justify-between p-3 rounded-lg border">
                            <div className="flex items-center space-x-3">
                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                <span className="text-sm font-medium">
                                    Platform
                                </span>
                            </div>
                            <Badge variant="default">Operational</Badge>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg border">
                            <div className="flex items-center space-x-3">
                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                <span className="text-sm font-medium">
                                    Payments
                                </span>
                            </div>
                            <Badge variant="default">Operational</Badge>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg border">
                            <div className="flex items-center space-x-3">
                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                <span className="text-sm font-medium">
                                    Bookings
                                </span>
                            </div>
                            <Badge variant="default">Operational</Badge>
                        </div>
                    </div>
                </CardContent>
            </Card>
            <SupportModal
                isOpen={showSupportModal}
                onClose={() => setShowSupportModal(false)}
                onSubmit={handleSubmitTicket}
            />
        </div>
    );
};

export default Support;
