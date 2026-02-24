import { useEffect, useState } from "react";
import { useToast } from "../../components/ui/use-toast";

interface Role {
  id: number;
  name: string;
  prefix?: string[];
}

interface AdminUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  passwordHash: string;
  roleId: number;
  prefix: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  role: Role;
}

interface AdminUserForm extends Omit<AdminUser, 'id' | 'passwordHash' | 'status' | 'createdAt' | 'updatedAt' | 'role'> {
  password: string;
}

const emptyForm: AdminUserForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
  roleId: 0,
  prefix: "",
};

import { apiRole } from "../../lib/roleService";

const AdminRoles = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<AdminUserForm>(emptyForm);
  const [isEdit, setIsEdit] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchUserList();
    fetchRoleList();
  }, []);

  const fetchUserList = async () => {
    setLoading(true);
    try {
      const response = await apiRole.userList();
      if (response?.success) {
        setUsers(response?.data || []);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      toast({ title: "Error", description: error || "Failed to load users", variant: "destructive",});
    } finally {
      setLoading(false);
    }
  };

  const fetchRoleList = async () => {
    try {
      const response = await apiRole.roleList();
      if (response?.success) {
        const updateRole = response?.success ? response.data?.filter((userRole:any) => ![1, 2].includes(userRole.id)) || [] : [];
        setRoles(updateRole.map((role: any) => ({
          id: role.id,
          name: role.name,
          prefix: role.prefix || []
        })));
      }
    } catch (error) {
      toast({ title: "Error", description: error || "Error fetching roles:", variant: "destructive",});
      console.error("Error fetching roles:", error);
    }
  };

  const openAddModal = () => {
    setForm({ ...emptyForm, roleId: roles[0]?.id || 0 });
    setEditingUserId(null);
    setIsEdit(false);
    setOpen(true);
  };

  const openEditModal = (user: AdminUser) => {
    setForm({
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      password: "",
      roleId: user.roleId,
      prefix: user.prefix,
    });
    setEditingUserId(user.id);
    setIsEdit(true);
    setOpen(true);
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRoleId = Number(e.target.value);
    setForm(prev => ({ 
      ...prev, 
      roleId: newRoleId,
      prefix: "" // Reset prefix when role changes
    }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Validate phone number (10 digits only)
    if (name === "phone") {
      const phoneRegex = /^\d{0,10}$/;
      if (value === "" || phoneRegex.test(value)) {
        setForm(prev => ({ ...prev, [name]: value }));
      }
      return;
    }
    
    if (name === "roleId") {
      handleRoleChange(e as React.ChangeEvent<HTMLSelectElement>);
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async () => {
    // Validate phone number (exactly 10 digits if provided)
    if (form.phone && form.phone.length !== 10) {
      toast({ title: "Error", description: "Phone number must be exactly 10 digits", variant: "destructive",});
      return;
    }

    try {
      const userData = {
        name: form.name,
        email: form.email,
        phone: form.phone || null,
        role_id: form.roleId,
        prefix: form.prefix,
      };

      if (form.password) {
        (userData as any).password = form.password;
      }

      if (isEdit && editingUserId) {
        // const response = await apiRole.updateUser(editingUserId, userData);
        // if (response?.success) {
        //   toast({ title: "Success", description: "User updated successfully" });
        //   fetchUserList();
        //   setOpen(false);
        // } else {
        // toast({ title: "Error", description: response?.msg || "Failed to update user", variant: "destructive",});
        // }
      } else {
        if (!form.password) {
          toast({ title: "Error", description: "Password is required for new users", variant: "destructive",});
          return;
        }
        
        const response = await apiRole.createUser(userData);
        fetchUserList();
        setOpen(false);
        if (response?.success) {
          toast({ title: "Success", description: "User created successfully" });
        } else {
          toast({ title: "Error", description: response?.msg || "Failed to create user", variant: "destructive",});
        }
      }
    } catch (error) {
      console.error("Error saving user:", error);
      toast({ title: "Error", description: error || "An error occurred", variant: "destructive",});
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        const response = await apiRole.deleteUser(id);
        if (response?.success) {
          toast({ title: "Success", description: "User deleted successfully" });
          fetchUserList();
        } else {
          toast({ title: "Error", description: response?.msg || "Failed to delete user", variant: "destructive",});
        }
      } catch (error) {
        console.error("Error deleting user:", error);
        toast({ title: "Error", description: error || "Failed to delete user", variant: "destructive",});
      }
    }
  };

  const getAvailablePrefixes = () => {
    const selectedRole = roles.find(r => r.id === form.roleId);
    return selectedRole?.prefix || [];
  };

  const isDisabled = Boolean(
    !form.name ||
    !form.email ||
    (!isEdit && !form.password) ||
    form.roleId === 0 ||
    !form.prefix ||
    (form.phone && form.phone.length !== 10)
  );
  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Admin Users</h1>
          <p className="text-sm text-gray-500 mt-1">Manage admin users and their permissions</p>
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-sm font-semibold transition-colors"
        >
          + Add Admin User
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3 font-semibold text-gray-700">Name</th>
              <th className="px-4 py-3 font-semibold text-gray-700">Email</th>
              <th className="px-4 py-3 font-semibold text-gray-700">Role</th>
              <th className="px-4 py-3 font-semibold text-gray-700">Prefix</th>
              <th className="px-4 py-3 font-semibold text-gray-700">Phone</th>
              <th className="px-4 py-3 font-semibold text-gray-700">Status</th>
              <th className="px-4 py-3 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-gray-500">Loading...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-gray-500">No users found</td></tr>
            ) : (
              users.map(user => (
                <tr key={user.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3"><span className="font-medium text-gray-800">{user.name}</span></td>
                  <td className="px-4 py-3 text-gray-600">{user.email}</td>
                  <td className="px-4 py-3"><span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">{user.role?.name || "Unknown"}</span></td>
                  <td className="px-4 py-3"><span className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs rounded-full font-medium">{user.prefix}</span></td>
                  <td className="px-4 py-3 text-gray-600">{user.phone || "-"}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 text-xs rounded-full font-medium ${
                    user.status === 'active' ? 'bg-green-100 text-green-700' : 
                    user.status === 'inactive' ? 'bg-gray-100 text-gray-700' : 
                    'bg-red-100 text-red-700'
                  }`}>{user.status}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEditModal(user)} className="text-indigo-600 hover:text-indigo-800 font-medium text-xs px-3 py-1 border border-indigo-200 rounded-md hover:bg-indigo-50 transition-colors">Edit</button>
                      <button onClick={() => handleDelete(user.id)} className="text-red-600 hover:text-red-800 font-medium text-xs px-3 py-1 border border-red-200 rounded-md hover:bg-red-50 transition-colors">Delete</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-lg p-6 shadow-xl">
            <h2 className="text-lg font-bold text-gray-800 mb-4">{isEdit ? "Edit Admin User" : "Add Admin User"}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input name="name" value={form.name} onChange={handleChange} placeholder="Full name" className="w-full border border-gray-300 px-3 py-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input name="phone" type="tel" value={form.phone || 0} onChange={handleChange} placeholder="10 digits only" className="w-full border border-gray-300 px-3 py-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
                {form.phone && form.phone.length !== 10 && (
                  <p className="text-xs text-red-500 mt-1">Phone must be exactly 10 digits</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="user@example.com" className="w-full border border-gray-300 px-3 py-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password {isEdit ? "(Leave blank to keep current)" : "*"}</label>
                <input name="password" type="password" value={form.password} onChange={handleChange} placeholder={isEdit ? "Enter new password" : "Create password"} className="w-full border border-gray-300 px-3 py-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
                <select name="roleId" value={form.roleId} onChange={handleChange} className="w-full border border-gray-300 px-3 py-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white">
                  <option value={0}>Select a role</option>
                  {roles.map(role => <option key={role.id} value={role.id}>{role.name}</option>)}
                </select>
              </div>
              {form.roleId > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prefix *</label>
                  <select name="prefix" value={form.prefix} onChange={handleChange} className="w-full border border-gray-300 px-3 py-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white">
                    <option value="">Select a prefix</option>
                    {getAvailablePrefixes().map((prefix, index) => <option key={index} value={prefix}>{prefix}</option>)}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">Available prefixes</p>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setOpen(false)} className="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors">Cancel</button>
              <button onClick={handleSubmit} disabled={isDisabled} className={`px-4 py-2 text-sm rounded-md transition-colors ${ isDisabled ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}>
                {isEdit ? "Update User" : "Create User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRoles;