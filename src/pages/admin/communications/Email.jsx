import { useState } from "react";
import { toast } from "sonner"; // FIX: Added toast — needed to show success/error feedback for all four actions
import { apiAdmin } from "@/lib/api"; // FIX: Added apiAdmin — needed to call backend test-send endpoint
import {
    Search,
    Filter,
    Download,
    Plus,
    Edit,
    Trash2,
    Eye,
    Send,
    Mail,
    Users,
    CheckCircle,
    MoreHorizontal,
    Loader2, // FIX: Added Loader2 — needed for loading spinner during test send API call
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

// Initial mock data — moved into state below so delete actually removes rows from the list
const initialTemplates = [
    {
        id: "TPL001",
        name: "Registration Welcome",
        subject: "Welcome to Aorbo Adventures!",
        category: "user",
        type: "registration",
        status: "active",
        lastModified: "2025-05-20",
        usage: 1250,
        content: "Welcome {{user_name}} to our platform...",
    },
    {
        id: "TPL002",
        name: "Password Reset",
        subject: "Reset Your Password",
        category: "user",
        type: "password_reset",
        status: "active",
        lastModified: "2025-05-18",
        usage: 450,
        content: "Hi {{user_name}}, you requested a password reset...",
    },
    {
        id: "TPL003",
        name: "Booking Confirmation",
        subject: "Your Trek Booking is Confirmed",
        category: "customer",
        type: "booking_confirmation",
        status: "active",
        lastModified: "2025-05-22",
        usage: 890,
        content: "Dear {{customer_name}}, your booking for {{trek_name}} is confirmed...",
    },
    {
        id: "TPL004",
        name: "Vendor Registration",
        subject: "Vendor Account Created",
        category: "vendor",
        type: "vendor_registration",
        status: "active",
        lastModified: "2025-05-15",
        usage: 125,
        content: "Welcome {{vendor_name}} to our vendor platform...",
    },
];

const AdminCommunicationEmail = () => {
    // FIX: templates moved into useState — was a const array outside component, so delete could never
    // update the rendered list (React only re-renders on state changes, not const mutations)
    const [templates, setTemplates] = useState(initialTemplates);

    // FIX: isSending added — Test Send button had no loading state, UI froze with no feedback during API call
    const [isSending, setIsSending] = useState(false);

    const [searchQuery, setSearchQuery] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

    // FIX: isEditDialogOpen existed but was never set to true — Edit Template button had no effect
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

    // FIX: isPreviewDialogOpen was missing — Preview button had no dialog to open
    const [isPreviewDialogOpen, setIsPreviewDialogOpen] = useState(false);

    // FIX: isTestSendDialogOpen was missing — Test Send button had no dialog to open
    const [isTestSendDialogOpen, setIsTestSendDialogOpen] = useState(false);

    // FIX: isDeleteDialogOpen was missing — Delete button had no confirmation dialog
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    // FIX: testSendEmail was missing — no state to hold the recipient email entered in Test Send dialog
    const [testSendEmail, setTestSendEmail] = useState("");

    // FIX: editForm state added — Edit dialog used defaultValue (uncontrolled) so changes were lost on re-render
    const [editForm, setEditForm] = useState({ name: "", subject: "", content: "" });

    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [newTemplate, setNewTemplate] = useState({
        name: "",
        subject: "",
        category: "user",
        type: "",
        content: "",
        status: "active",
    });

    // FIX: filteredTemplates now reads from `templates` state instead of the old const array
    // so the list updates immediately after a delete without needing a page refresh
    const filteredTemplates = templates.filter((template) => {
        const matchesSearch =
            template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            template.subject.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory =
            categoryFilter === "all" || template.category === categoryFilter;
        const matchesStatus =
            statusFilter === "all" || template.status === statusFilter;
        return matchesSearch && matchesCategory && matchesStatus;
    });

    // FIX: handlePreview was missing entirely — Preview DropdownMenuItem had no onClick, clicking did nothing
    const handlePreview = (template) => {
        setSelectedTemplate(template); // FIX: store which template to preview
        setIsPreviewDialogOpen(true);  // FIX: open the preview dialog
    };

    // FIX: handleEditTemplate was missing entirely — Edit Template DropdownMenuItem had no onClick
    const handleEditTemplate = (template) => {
        setSelectedTemplate(template); // FIX: store which template to edit
        // FIX: populate editForm with current values so the inputs are pre-filled and controlled
        setEditForm({ name: template.name, subject: template.subject, content: template.content });
        setIsEditDialogOpen(true);     // FIX: open the edit dialog (state existed but was never set to true)
    };

    // FIX: saveEdit was missing — Edit dialog Save button had no handler, changes were never applied
    const saveEdit = () => {
        // FIX: update the template in state with the edited values so the table row reflects the change
        setTemplates((prev) =>
            prev.map((t) =>
                t.id === selectedTemplate.id
                    ? { ...t, name: editForm.name, subject: editForm.subject, content: editForm.content, lastModified: new Date().toISOString().split("T")[0] }
                    : t
            )
        );
        toast.success("Template updated successfully"); // FIX: show confirmation toast after save
        setIsEditDialogOpen(false); // FIX: close dialog after saving
        setSelectedTemplate(null);  // FIX: clear selection
    };

    // FIX: handleTestSend was missing entirely — Test Send DropdownMenuItem had no onClick
    const handleTestSend = (template) => {
        setSelectedTemplate(template); // FIX: store which template to test send
        setTestSendEmail("");          // FIX: reset recipient email field each time dialog opens
        setIsTestSendDialogOpen(true); // FIX: open the test send dialog
    };

    // FIX: confirmTestSend was missing — Test Send dialog Send button only had a console.log, never called the API
    const confirmTestSend = async () => {
        if (!testSendEmail) return; // FIX: guard — do nothing if no email entered
        try {
            setIsSending(true); // FIX: show loading state on button during API call
            // FIX: Call the backend POST /api/admin/email/test-send endpoint
            // Previously this was just a console.log — no actual email was sent
            await apiAdmin.post("/api/admin/email/test-send", {
                recipient: testSendEmail,           // FIX: send to the address entered in the dialog
                templateName: selectedTemplate?.name,
                templateSubject: selectedTemplate?.subject,
                templateContent: selectedTemplate?.content,
            });
            toast.success(`Test email sent to ${testSendEmail}`); // FIX: show success feedback
            setIsTestSendDialogOpen(false); // FIX: close dialog on success
            setTestSendEmail("");           // FIX: reset email field
        } catch (err) {
            // FIX: show error toast instead of silently failing
            toast.error(err.message || "Failed to send test email");
        } finally {
            setIsSending(false); // FIX: always clear loading state
        }
    };

    // FIX: handleDelete was missing entirely — Delete DropdownMenuItem had no onClick
    const handleDelete = (template) => {
        setSelectedTemplate(template); // FIX: store which template to delete
        setIsDeleteDialogOpen(true);   // FIX: open the delete confirmation dialog
    };

    // FIX: confirmDelete only had a console.log — it never removed the template from state
    // so the row stayed in the table after clicking Delete
    const confirmDelete = () => {
        // FIX: filter out the deleted template from state so the table row disappears immediately
        setTemplates((prev) => prev.filter((t) => t.id !== selectedTemplate.id));
        toast.success(`"${selectedTemplate?.name}" deleted`); // FIX: show confirmation toast
        setIsDeleteDialogOpen(false); // FIX: close the confirmation dialog
        setSelectedTemplate(null);    // FIX: clear selection
    };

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

    const getCategoryColor = (category) => {
        switch (category) {
            case "user":
                return "bg-blue-100 text-blue-800";
            case "customer":
                return "bg-purple-100 text-purple-800";
            case "vendor":
                return "bg-orange-100 text-orange-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    return (
        <div>
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold">Email Templates</h1>
                    <p className="text-gray-500">
                        Manage email templates for customer and vendor communications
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
                        <CardTitle className="text-sm font-medium">Total Templates</CardTitle>
                        <Mail className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">24</div>
                        <p className="text-xs text-muted-foreground">All categories</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Active Templates</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">20</div>
                        <p className="text-xs text-muted-foreground">Currently in use</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Emails Sent</CardTitle>
                        <Send className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">12.5K</div>
                        <p className="text-xs text-muted-foreground">This month</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Most Used</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">Registration</div>
                        <p className="text-xs text-muted-foreground">1,250 uses</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Email Templates</CardTitle>
                    <CardDescription>
                        Manage templates for registration, booking confirmations, password resets, and other operational activities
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
                        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="Category" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Categories</SelectItem>
                                <SelectItem value="user">User</SelectItem>
                                <SelectItem value="customer">Customer</SelectItem>
                                <SelectItem value="vendor">Vendor</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-40">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="draft">Draft</SelectItem>
                                <SelectItem value="inactive">Inactive</SelectItem>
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
                                    <TableHead>Category</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Usage Stats</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredTemplates.map((template) => (
                                    <TableRow key={template.id}>
                                        <TableCell>
                                            <div>
                                                <div className="font-medium">{template.name}</div>
                                                <div className="text-sm text-gray-500">{template.subject}</div>
                                                <div className="text-xs text-gray-400">ID: {template.id}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={getCategoryColor(template.category)}>
                                                {template.category}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm">{template.type.replace("_", " ")}</div>
                                        </TableCell>
                                        <TableCell>
                                            <div>
                                                <div className="font-medium">{template.usage.toLocaleString()} uses</div>
                                                <div className="text-xs text-gray-500">Modified: {template.lastModified}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={getStatusColor(template.status)}>
                                                {template.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="sm">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                    <DropdownMenuSeparator />
                                                    {/* FIX: onClick was missing on all four items — buttons did nothing when clicked */}
                                                    <DropdownMenuItem onClick={() => handlePreview(template)}>
                                                        <Eye className="mr-2 h-4 w-4" />
                                                        Preview
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleEditTemplate(template)}>
                                                        <Edit className="mr-2 h-4 w-4" />
                                                        Edit Template
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleTestSend(template)}>
                                                        <Send className="mr-2 h-4 w-4" />
                                                        Test Send
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        className="text-red-600"
                                                        onClick={() => handleDelete(template)}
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

            {/* Create Template Dialog — unchanged */}
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogContent className="max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>Create Email Template</DialogTitle>
                        <DialogDescription>
                            Create a new email template for customer or vendor communications
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                        <div>
                            <Label htmlFor="name">Template Name</Label>
                            <Input
                                id="name"
                                value={newTemplate.name}
                                onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                                placeholder="e.g., Welcome Email"
                            />
                        </div>
                        <div>
                            <Label htmlFor="category">Category</Label>
                            <Select
                                value={newTemplate.category}
                                onValueChange={(value) => setNewTemplate({ ...newTemplate, category: value })}
                            >
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="user">User</SelectItem>
                                    <SelectItem value="customer">Customer</SelectItem>
                                    <SelectItem value="vendor">Vendor</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="md:col-span-2">
                            <Label htmlFor="subject">Email Subject</Label>
                            <Input
                                id="subject"
                                value={newTemplate.subject}
                                onChange={(e) => setNewTemplate({ ...newTemplate, subject: e.target.value })}
                                placeholder="Email subject line"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <Label htmlFor="content">Email Content</Label>
                            <Textarea
                                id="content"
                                value={newTemplate.content}
                                onChange={(e) => setNewTemplate({ ...newTemplate, content: e.target.value })}
                                placeholder="Email content... Use {{variable_name}} for dynamic content"
                                rows={8}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Cancel</Button>
                        <Button>Create Template</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* FIX: Preview dialog — was missing entirely, Preview button had no modal to open */}
            <Dialog open={isPreviewDialogOpen} onOpenChange={setIsPreviewDialogOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Preview: {selectedTemplate?.name}</DialogTitle>
                        <DialogDescription>Subject: {selectedTemplate?.subject}</DialogDescription>
                    </DialogHeader>
                    <div className="py-4 space-y-3">
                        <div className="text-sm text-gray-500">
                            Category: <span className="font-medium text-gray-800">{selectedTemplate?.category}</span>
                        </div>
                        <div className="text-sm text-gray-500">
                            Type: <span className="font-medium text-gray-800">{selectedTemplate?.type?.replace("_", " ")}</span>
                        </div>
                        {/* FIX: render template content in a readable box — was never shown before */}
                        <div className="border rounded-lg p-4 bg-gray-50 min-h-32 text-sm whitespace-pre-wrap">
                            {selectedTemplate?.content || "No content available."}
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsPreviewDialogOpen(false)}>Close</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* FIX: Edit Template dialog — isEditDialogOpen existed but was never set to true, so dialog never opened.
                Also switched from uncontrolled defaultValue to controlled editForm state so edits are saved correctly. */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>Edit Template: {selectedTemplate?.name}</DialogTitle>
                        <DialogDescription>Update the email template details</DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                        <div>
                            <Label>Template Name</Label>
                            {/* FIX: changed from defaultValue to value+onChange — uncontrolled input lost changes on re-render */}
                            <Input
                                value={editForm.name}
                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                            />
                        </div>
                        <div>
                            <Label>Email Subject</Label>
                            {/* FIX: changed from defaultValue to value+onChange */}
                            <Input
                                value={editForm.subject}
                                onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })}
                            />
                        </div>
                        <div className="md:col-span-2">
                            <Label>Email Content</Label>
                            {/* FIX: changed from defaultValue to value+onChange */}
                            <Textarea
                                value={editForm.content}
                                onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
                                rows={8}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
                        {/* FIX: Save Changes now calls saveEdit() which updates the template in state — was just closing the dialog before */}
                        <Button onClick={saveEdit}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* FIX: Test Send dialog — was missing entirely. Also confirmTestSend now calls the real API
                instead of just console.log, so the email is actually sent */}
            <Dialog open={isTestSendDialogOpen} onOpenChange={setIsTestSendDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Test Send: {selectedTemplate?.name}</DialogTitle>
                        <DialogDescription>Send a test email to verify this template</DialogDescription>
                    </DialogHeader>
                    <div className="py-4 space-y-3">
                        <Label htmlFor="testEmail">Recipient Email</Label>
                        <Input
                            id="testEmail"
                            type="email"
                            placeholder="Enter email address"
                            value={testSendEmail}
                            onChange={(e) => setTestSendEmail(e.target.value)} // FIX: controlled input — captures recipient email
                        />
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsTestSendDialogOpen(false)}>Cancel</Button>
                        {/* FIX: onClick now calls confirmTestSend which hits the real backend API — was just console.log before */}
                        <Button
                            onClick={confirmTestSend}
                            disabled={!testSendEmail || isSending} // FIX: disabled when no email or while sending
                        >
                            {isSending ? ( // FIX: show spinner while API call is in progress
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Send className="mr-2 h-4 w-4" />
                            )}
                            {isSending ? "Sending..." : "Send Test"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* FIX: Delete confirmation dialog — was missing entirely. confirmDelete now removes the template
                from state so the row disappears from the table — was only console.log before */}
            <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete Template</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete{" "}
                            <span className="font-semibold">{selectedTemplate?.name}</span>?
                            This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
                        {/* FIX: onClick calls confirmDelete which filters the template out of state — was missing before */}
                        <Button variant="destructive" onClick={confirmDelete}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AdminCommunicationEmail;
