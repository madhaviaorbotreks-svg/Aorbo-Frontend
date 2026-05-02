import { useState } from "react";
import {
    Search,
    Filter,
    Download,
    Plus,
    Edit,
    Trash2,
    Eye,
    Send,
    MessageSquare,
    Users,
    CheckCircle,
    MoreHorizontal,
} from "lucide-react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

// Mock data for SMS/WhatsApp templates
const smsTemplatesData = [
    {
        id: "SMS001",
        name: "OTP Verification",
        content:
            "Your OTP for Aorbo Adventures is {{otp}}. Valid for 10 minutes. Do not share with anyone.",
        category: "otp",
        type: "sms",
        targetAudience: "customer",
        status: "active",
        lastModified: "2025-05-20",
        usage: 2450,
        variables: ["otp"],
    },
    {
        id: "SMS002",
        name: "Booking Confirmation",
        content:
            "Hi {{customer_name}}, your booking for {{trek_name}} on {{date}} is confirmed. Booking ID: {{booking_id}}",
        category: "booking",
        type: "sms",
        targetAudience: "customer",
        status: "active",
        lastModified: "2025-05-18",
        usage: 1890,
        variables: ["customer_name", "trek_name", "date", "booking_id"],
    },
    {
        id: "WA001",
        name: "Payment Reminder",
        content:
            "Hello {{customer_name}}, your payment of ₹{{amount}} for {{trek_name}} is due on {{due_date}}. Pay now: {{payment_link}}",
        category: "payment",
        type: "whatsapp",
        targetAudience: "customer",
        status: "active",
        lastModified: "2025-05-22",
        usage: 567,
        variables: [
            "customer_name",
            "amount",
            "trek_name",
            "due_date",
            "payment_link",
        ],
    },
    {
        id: "SMS003",
        name: "Vendor Commission Alert",
        content:
            "Hi {{vendor_name}}, your commission of ₹{{amount}} has been processed for booking {{booking_id}}.",
        category: "commission",
        type: "sms",
        targetAudience: "vendor",
        status: "active",
        lastModified: "2025-05-15",
        usage: 234,
        variables: ["vendor_name", "amount", "booking_id"],
    },
];
const AdminCommunicationTemplates = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [audienceFilter, setAudienceFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isPreviewDialogOpen, setIsPreviewDialogOpen] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [newTemplate, setNewTemplate] = useState({
        name: "",
        content: "",
        category: "otp",
        type: "sms",
        targetAudience: "customer",
        status: "active",
    });
    const filteredTemplates = smsTemplatesData.filter((template) => {
        const matchesSearch =
            template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            template.content.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesType =
            typeFilter === "all" || template.type === typeFilter;
        const matchesCategory =
            categoryFilter === "all" || template.category === categoryFilter;
        const matchesAudience =
            audienceFilter === "all" ||
            template.targetAudience === audienceFilter;
        const matchesStatus =
            statusFilter === "all" || template.status === statusFilter;
        return (
            matchesSearch &&
            matchesType &&
            matchesCategory &&
            matchesAudience &&
            matchesStatus
        );
    });
    const getStatusColor = (status) => {
        switch (status) {
            case "active":
                return "bg-green-100 text-green-800";
            case "draft":
                return "bg-yellow-100 text-yellow-800";
            case "inactive":
                return "bg-red-100 text-red-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };
    const getTypeColor = (type) => {
        switch (type) {
            case "sms":
                return "bg-blue-100 text-blue-800";
            case "whatsapp":
                return "bg-green-100 text-green-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };
    const getCategoryColor = (category) => {
        switch (category) {
            case "otp":
                return "bg-purple-100 text-purple-800";
            case "booking":
                return "bg-orange-100 text-orange-800";
            case "payment":
                return "bg-red-100 text-red-800";
            case "commission":
                return "bg-blue-100 text-blue-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };
    const handleEditTemplate = (template) => {
        console.log("Editing template:", template);
        setSelectedTemplate(template);
        setNewTemplate({
            name: template.name,
            content: template.content,
            category: template.category,
            type: template.type,
            targetAudience: template.targetAudience,
            status: template.status,
        });
        setIsEditDialogOpen(true);
    };
    const handlePreviewTemplate = (template) => {
        console.log("Previewing template:", template);
        setSelectedTemplate(template);
        setIsPreviewDialogOpen(true);
    };
    const handleDeleteTemplate = (template) => {
        console.log("Deleting template:", template);
        if (
            confirm(
                `Are you sure you want to delete the template "${template.name}"?`
            )
        ) {
            // Here you would implement the delete functionality
            alert("Template deleted successfully!");
        }
    };
    const handleTestSend = (template) => {
        console.log("Test sending template:", template);
        const phoneNumber = prompt("Enter phone number for test message:");
        if (phoneNumber) {
            alert(
                `Test message sent to ${phoneNumber} using template: ${template.name}`
            );
        }
    };
    const handleCreateTemplate = () => {
        console.log("Creating template:", newTemplate);
        setIsCreateDialogOpen(false);
        setNewTemplate({
            name: "",
            content: "",
            category: "otp",
            type: "sms",
            targetAudience: "customer",
            status: "active",
        });
        alert("Template created successfully!");
    };
    const handleUpdateTemplate = () => {
        console.log("Updating template:", selectedTemplate, newTemplate);
        setIsEditDialogOpen(false);
        setSelectedTemplate(null);
        alert("Template updated successfully!");
    };
    const getPreviewContent = (template) => {
        if (
            !template ||
            !template.variables ||
            template.variables.length === 0
        ) {
            return template?.content || "";
        }
        let previewContent = template.content;
        const sampleValues = {
            customer_name: "John Doe",
            otp: "123456",
            booking_id: "BOOK001",
            trek_name: "Everest Base Camp",
            date: "2025-06-15",
            amount: "25050",
            due_date: "2025-06-10",
            payment_link: "https://pay.example.com/abc123",
            vendor_name: "Mountain Adventures",
        };
        template.variables.forEach((variable) => {
            previewContent = previewContent.replace(
                `{{${variable}}}`,
                sampleValues[variable] || `[${variable}]`
            );
        });
        return previewContent;
    };
    return (
        <div>
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold">
                        SMS/WhatsApp Templates
                    </h1>
                    <p className="text-gray-500">
                        Manage message templates for OTP, booking details, and
                        other operational activities
                    </p>
                </div>
                <div className="flex gap-2 mt-4 lg:mt-0">
                    <Button variant="outline">
                        <Download className="mr-2 h-4 w-4" />
                        Export Templates
                    </Button>
                    <Button onClick={() => setIsCreateDialogOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        Create Template
                    </Button>
                </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Templates
                        </CardTitle>
                        <MessageSquare className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">24</div>
                        <p className="text-xs text-muted-foreground">
                            All types
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Active Templates
                        </CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">20</div>
                        <p className="text-xs text-muted-foreground">
                            Currently in use
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Messages Sent
                        </CardTitle>
                        <Send className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">45.2K</div>
                        <p className="text-xs text-muted-foreground">
                            This month
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">
                            Most Used
                        </CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">OTP</div>
                        <p className="text-xs text-muted-foreground">
                            2,450 uses
                        </p>
                    </CardContent>
                </Card>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Message Templates</CardTitle>
                    <CardDescription>
                        Manage SMS and WhatsApp templates for customer and
                        vendor communications
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col lg:flex-row gap-4 mb-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <Input
                                placeholder="Search templates..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <Select
                            value={typeFilter}
                            onValueChange={setTypeFilter}
                        >
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Types</SelectItem>
                                <SelectItem value="sms">SMS</SelectItem>
                                <SelectItem value="whatsapp">
                                    WhatsApp
                                </SelectItem>
                            </SelectContent>
                        </Select>
                        <Select
                            value={categoryFilter}
                            onValueChange={setCategoryFilter}
                        >
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="Category" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    All Categories
                                </SelectItem>
                                <SelectItem value="otp">OTP</SelectItem>
                                <SelectItem value="booking">Booking</SelectItem>
                                <SelectItem value="payment">Payment</SelectItem>
                                <SelectItem value="commission">
                                    Commission
                                </SelectItem>
                            </SelectContent>
                        </Select>
                        <Select
                            value={audienceFilter}
                            onValueChange={setAudienceFilter}
                        >
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="Audience" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    All Audience
                                </SelectItem>
                                <SelectItem value="customer">
                                    Customer
                                </SelectItem>
                                <SelectItem value="vendor">Vendor</SelectItem>
                            </SelectContent>
                        </Select>
                        <Button variant="outline">
                            <Filter className="mr-2 h-4 w-4" />
                            Filters
                        </Button>
                    </div>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Template Details</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Category</TableHead>
                                    <TableHead>Audience</TableHead>
                                    <TableHead>Usage Stats</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredTemplates.map((template) => (
                                    <TableRow key={template.id}>
                                        <TableCell>
                                            <div className="font-medium">
                                                {template.name}
                                                <div className="text-sm text-gray-500 max-w-xs">
                                                    {template.content.length >
                                                    50
                                                        ? `${template.content.substring(
                                                              0,
                                                              50
                                                          )}...`
                                                        : template.content}
                                                </div>
                                                <div className="text-xs text-gray-400">
                                                    ID: {template.id}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                className={getTypeColor(
                                                    template.type
                                                )}
                                            >
                                                {template.type.toUpperCase()}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                className={getCategoryColor(
                                                    template.category
                                                )}
                                            >
                                                {template.category}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm capitalize">
                                                {template.targetAudience}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm">
                                                {template.usage.toLocaleString()}{" "}
                                                uses
                                                <div className="text-xs text-gray-500">
                                                    Modified:{" "}
                                                    {template.lastModified}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                className={getStatusColor(
                                                    template.status
                                                )}
                                            >
                                                {template.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                    >
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>
                                                        Actions
                                                    </DropdownMenuLabel>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            handlePreviewTemplate(
                                                                template
                                                            )
                                                        }
                                                    >
                                                        <Eye className="mr-2 h-4 w-4" />
                                                        Preview
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            handleEditTemplate(
                                                                template
                                                            )
                                                        }
                                                    >
                                                        <Edit className="mr-2 h-4 w-4" />
                                                        Edit Template
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            handleTestSend(
                                                                template
                                                            )
                                                        }
                                                    >
                                                        <Send className="mr-2 h-4 w-4" />
                                                        Test Send
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            handleDeleteTemplate(
                                                                template
                                                            )
                                                        }
                                                        className="text-red-600"
                                                    >
                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
            <Dialog
                open={isCreateDialogOpen}
                onOpenChange={setIsCreateDialogOpen}
            >
                <DialogContent className="max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>Create Message Template</DialogTitle>
                        <DialogDescription>
                            Create a new SMS or WhatsApp template for customer
                            or vendor communications
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                        <div>
                            <Label htmlFor="name">Template Name</Label>
                            <Input
                                id="name"
                                value={newTemplate.name}
                                onChange={(e) =>
                                    setNewTemplate({
                                        ...newTemplate,
                                        name: e.target.value,
                                    })
                                }
                                placeholder="e.g., OTP Verification"
                            />
                        </div>
                        <div>
                            <Label htmlFor="type">Message Type</Label>
                            <Select
                                value={newTemplate.type}
                                onValueChange={(value) =>
                                    setNewTemplate({
                                        ...newTemplate,
                                        type: value,
                                    })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="sms">SMS</SelectItem>
                                    <SelectItem value="whatsapp">
                                        WhatsApp
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="category">Category</Label>
                            <Select
                                value={newTemplate.category}
                                onValueChange={(value) =>
                                    setNewTemplate({
                                        ...newTemplate,
                                        category: value,
                                    })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="otp">OTP</SelectItem>
                                    <SelectItem value="booking">
                                        Booking
                                    </SelectItem>
                                    <SelectItem value="payment">
                                        Payment
                                    </SelectItem>
                                    <SelectItem value="commission">
                                        Commission
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="audience">Target Audience</Label>
                            <Select
                                value={newTemplate.targetAudience}
                                onValueChange={(value) =>
                                    setNewTemplate({
                                        ...newTemplate,
                                        targetAudience: value,
                                    })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Audience" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="customer">
                                        Customer
                                    </SelectItem>
                                    <SelectItem value="vendor">
                                        Vendor
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="md:col-span-2">
                            <Label htmlFor="content">Message Content</Label>
                            <Textarea
                                id="content"
                                value={newTemplate.content}
                                onChange={(e) =>
                                    setNewTemplate({
                                        ...newTemplate,
                                        content: e.target.value,
                                    })
                                }
                                placeholder="Message content... Use {{variable_name}} for dynamic content"
                                rows={4}
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Use variables like {"{{"} customer_name {"}}"},{"  "}
                                {"{{"} otp {"}}"}, {"{{"} booking_id {"}}"}, etc.
                            </p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsCreateDialogOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button onClick={handleCreateTemplate}>
                            Create Template
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>Edit Message Template</DialogTitle>
                        <DialogDescription>
                            Update the message template details
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                        <div>
                            <Label htmlFor="edit-name">Template Name</Label>
                            <Input
                                id="edit-name"
                                value={newTemplate.name}
                                onChange={(e) =>
                                    setNewTemplate({
                                        ...newTemplate,
                                        name: e.target.value,
                                    })
                                }
                                placeholder="e.g., OTP Verification"
                            />
                        </div>
                        <div>
                            <Label htmlFor="edit-type">Message Type</Label>
                            <Select
                                value={newTemplate.type}
                                onValueChange={(value) =>
                                    setNewTemplate({
                                        ...newTemplate,
                                        type: value,
                                    })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="sms">SMS</SelectItem>
                                    <SelectItem value="whatsapp">
                                        WhatsApp
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="edit-category">Category</Label>
                            <Select
                                value={newTemplate.category}
                                onValueChange={(value) =>
                                    setNewTemplate({
                                        ...newTemplate,
                                        category: value,
                                    })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="otp">OTP</SelectItem>
                                    <SelectItem value="booking">
                                        Booking
                                    </SelectItem>
                                    <SelectItem value="payment">
                                        Payment
                                    </SelectItem>
                                    <SelectItem value="commission">
                                        Commission
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="edit-audience">
                                Target Audience
                            </Label>
                            <Select
                                value={newTemplate.targetAudience}
                                onValueChange={(value) =>
                                    setNewTemplate({
                                        ...newTemplate,
                                        targetAudience: value,
                                    })
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Audience" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="customer">
                                        Customer
                                    </SelectItem>
                                    <SelectItem value="vendor">
                                        Vendor
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="md:col-span-2">
                            <Label htmlFor="edit-content">
                                Message Content
                            </Label>
                            <Textarea
                                id="edit-content"
                                value={newTemplate.content}
                                onChange={(e) =>
                                    setNewTemplate({
                                        ...newTemplate,
                                        content: e.target.value,
                                    })
                                }
                                placeholder="Message content... Use {{variable_name}} for dynamic content"
                                rows={4}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsEditDialogOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button onClick={handleUpdateTemplate}>
                            Update Template
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <Dialog
                open={isPreviewDialogOpen}
                onOpenChange={setIsPreviewDialogOpen}
            >
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Template Preview</DialogTitle>
                        <DialogDescription>
                            Preview of the message template
                        </DialogDescription>
                    </DialogHeader>
                    {selectedTemplate && (
                        <div className="py-4">
                            <div className="bg-gray-50 p-4 rounded-lg mb-4">
                                <h4 className="font-medium mb-2">
                                    Template Details:
                                </h4>
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                    <div>
                                        <strong>Name:</strong>{" "}
                                        {selectedTemplate.name}
                                    </div>
                                    <div>
                                        <strong>Type:</strong>{" "}
                                        {selectedTemplate.type.toUpperCase()}
                                    </div>
                                    <div>
                                        <strong>Category:</strong>{" "}
                                        {selectedTemplate.category}
                                    </div>
                                    <div>
                                        <strong>Audience:</strong>{" "}
                                        {selectedTemplate.targetAudience}
                                    </div>
                                </div>
                            </div>
                            <div className="bg-blue-50 p-4 rounded-lg mb-4">
                                <h4 className="font-medium mb-2">
                                    Original Content:
                                </h4>
                                <p className="text-sm">
                                    {selectedTemplate.content}
                                </p>
                            </div>
                            <div className="bg-green-50 p-4 rounded-lg">
                                <h4 className="font-medium mb-2">
                                    Preview with Sample Data:
                                </h4>
                                <p className="text-sm">
                                    {getPreviewContent(selectedTemplate)}
                                </p>
                            </div>
                            {selectedTemplate.variables &&
                                selectedTemplate.variables.length > 0 && (
                                    <div className="mt-4">
                                        <h4 className="font-medium mb-2">
                                            Available Variables:
                                        </h4>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedTemplate.variables.map(
                                                (variable) => (
                                                    <Badge
                                                        variant="outline"
                                                        key={variable}
                                                    >{`{{${variable}}}`}</Badge>
                                                )
                                            )}
                                        </div>
                                    </div>
                                )}
                        </div>
                    )}
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsPreviewDialogOpen(false)}
                        >
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};
export default AdminCommunicationTemplates;
