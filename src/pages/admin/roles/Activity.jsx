import React, { useState, useEffect, useCallback } from 'react';
import {
  Users, Shield, Activity, Plus, Edit2, Trash2, Eye, EyeOff,
  Loader2, Check, X, AlertCircle, Download, Filter, Search,
  ChevronDown, Clock, User, Lock, Unlock, RefreshCw, ChevronRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from 'sonner';
import { apiRole } from '../../../lib/roleService';

const AdminRolesActivity = () => {
  const [state, setState] = useState({
    users: [],
    permissions: [],
    userPermissions: [],
    isLoading: true,
    isSubmitting: false,
    filters: { searchTerm: '' },
    // Modal state
    showModal: false,
    selectedUser: null,
    selectedPermissions: [],
    isDropdownOpen: false,
  });

  // ========== INITIALIZATION ==========
  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));

      // Fetch users
      const usersRes = await apiRole.userList({});
      // Fetch permissions
      const permissionsRes = await apiRole.getPermission({});
      // Fetch user permissions
      const userPermissionsRes = await apiRole.getAllUSer();

      console.log("Users:", usersRes);
      console.log("Permissions:", permissionsRes);
      console.log("User Permissions:", userPermissionsRes);

      setState(prev => ({
        ...prev,
        users: usersRes?.success ? usersRes?.data || [] : [],
        permissions: permissionsRes?.success ? permissionsRes?.data || [] : [],
        userPermissions: userPermissionsRes?.success ? userPermissionsRes?.data || [] : [],
      }));

      toast.success('Data loaded successfully');
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  // ========== FILTERING ==========
  const filteredUserPermissions = useCallback(() => {
    if (!state.filters.searchTerm) return state.userPermissions;
    
    const searchLower = state.filters.searchTerm.toLowerCase();
    return state.userPermissions.filter(up =>
      up.user_id.toString().includes(searchLower) ||
      up.role.name.toLowerCase().includes(searchLower)
    );
  }, [state.userPermissions, state.filters.searchTerm]);

  // ========== MODAL HANDLERS ==========
  const handleOpenModal = () => {
    setState(prev => ({
      ...prev,
      showModal: true,
      selectedUser: null,
      selectedPermissions: [],
    }));
  };

  const handleCloseModal = () => {
    setState(prev => ({
      ...prev,
      showModal: false,
      selectedUser: null,
      selectedPermissions: [],
      isDropdownOpen: false,
    }));
  };

  // ========== USER SELECTION ==========
  const handleSelectUser = (user) => {
    setState(prev => ({
      ...prev,
      selectedUser: user,
      isDropdownOpen: false,
      selectedPermissions: [],
    }));
  };

  // ========== PERMISSION TOGGLE ==========
  const handleTogglePermission = (permissionId) => {
    setState(prev => ({
      ...prev,
      selectedPermissions: prev.selectedPermissions.includes(permissionId)
        ? prev.selectedPermissions.filter(id => id !== permissionId)
        : [...prev.selectedPermissions, permissionId],
    }));
  };

  // ========== ASSIGN PERMISSIONS ==========
  const handleAssignPermissions = async () => {
    if (!state.selectedUser || state.selectedPermissions.length === 0) {
      toast.error('Please select user and at least one permission');
      return;
    }

    setState(prev => ({ ...prev, isSubmitting: true }));
    try {
      const payload = {
        user_id: state.selectedUser.id,
        role_id: state.selectedUser.roleId,
        permission_id: state.selectedPermissions,
      };

      console.log("Assigning permissions:", payload);

      const response = await apiRole.assignPermission(payload);

      if (response?.success) {
        toast.success(response?.message || 'Permissions assigned successfully');
        
        // Reload data
        await fetchAllData();
        
        // Close modal
        handleCloseModal();
      } else {
        toast.error(response?.message || 'Failed to assign permissions');
      }
    } catch (error) {
      console.error('Error assigning permissions:', error);
      toast.error(error?.message || 'Failed to assign permissions');
    } finally {
      setState(prev => ({ ...prev, isSubmitting: false }));
    }
  };

  // ========== LOADING STATE ==========
  if (state.isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="animate-spin text-blue-600 mx-auto mb-4" size={40} />
          <p className="text-slate-600">Loading data...</p>
        </div>
      </div>
    );
  }

  const filteredUserPermissionsList = filteredUserPermissions();

  return (
    <div className="space-y-6 p-6 bg-slate-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Role & Permission Management</h1>
          <p className="text-slate-600 mt-1">Manage user permissions and role assignments</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchAllData}
            disabled={state.isLoading}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
          <button
            onClick={handleOpenModal}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2"
          >
            <Plus size={18} />
            Assign Permission
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Users className="text-blue-600" size={32} />
              <div>
                <p className="text-sm text-slate-600">Total Users</p>
                <p className="text-2xl font-bold">{state.users.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Lock className="text-green-600" size={32} />
              <div>
                <p className="text-sm text-slate-600">Total Permissions</p>
                <p className="text-2xl font-bold">{state.permissions.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Shield className="text-purple-600" size={32} />
              <div>
                <p className="text-sm text-slate-600">Users with Permissions</p>
                <p className="text-2xl font-bold">{state.userPermissions.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* User Permissions Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users size={20} />
            User Permissions ({filteredUserPermissionsList.length})
          </CardTitle>
          <div className="mt-4">
            <input
              type="text"
              placeholder="Search by user ID or role..."
              value={state.filters.searchTerm}
              onChange={(e) => setState(prev => ({
                ...prev,
                filters: { ...prev.filters, searchTerm: e.target.value }
              }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-100 border-b border-slate-300">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold">User ID</th>
                  <th className="text-left px-4 py-3 font-semibold">Role</th>
                  <th className="text-left px-4 py-3 font-semibold">Permissions</th>
                  <th className="text-center px-4 py-3 font-semibold">Count</th>
                  <th className="text-center px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUserPermissionsList.length > 0 ? (
                  filteredUserPermissionsList.map((up, idx) => (
                    <tr key={idx} className="border-b border-slate-200 hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-semibold text-blue-600">#{up.user_id}</td>
                      <td className="px-4 py-3">
                        <span className="px-3 py-1 bg-blue-100 text-blue-900 text-xs rounded-full font-medium">
                          {up.role.name}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {up.permissions.slice(0, 3).map(p => (
                            <span key={p.id} className="px-2 py-1 bg-green-100 text-green-900 text-xs rounded">
                              {p.name}
                            </span>
                          ))}
                          {up.permissions.length > 3 && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-900 text-xs rounded">
                              +{up.permissions.length - 3} more
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="font-bold text-purple-600">{up.permissions.length}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => {
                            const user = state.users.find(u => u.id === up.user_id);
                            if (user) {
                              setState(prev => ({
                                ...prev,
                                showModal: true,
                                selectedUser: user,
                                selectedPermissions: up.permissions.map(p => p.id),
                              }));
                            }
                          }}
                          className="px-3 py-1 bg-slate-200 hover:bg-slate-300 rounded text-xs font-semibold transition-colors flex items-center gap-1 justify-center"
                        >
                          <Edit2 size={14} />
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center px-4 py-6 text-slate-500">
                      No user permissions found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Permission Assignment Modal */}
      {state.showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="flex flex-row items-center justify-between pb-4 border-b sticky top-0 bg-white">
              <CardTitle className="flex items-center gap-2">
                <Lock size={20} />
                Assign Permissions
              </CardTitle>
              <button
                onClick={handleCloseModal}
                className="p-1 hover:bg-slate-100 rounded"
              >
                <X size={20} />
              </button>
            </CardHeader>

            <CardContent className="pt-6 space-y-4">
              {/* User Selection Dropdown */}
              <div className="relative">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Select User <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <button
                    onClick={() => setState(prev => ({
                      ...prev,
                      isDropdownOpen: !prev.isDropdownOpen
                    }))}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-white text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <span className={state.selectedUser ? 'text-slate-900' : 'text-slate-500'}>
                      {state.selectedUser 
                        ? `${state.selectedUser.name} (#${state.selectedUser.id})` 
                        : 'Choose a user...'}
                    </span>
                    <ChevronDown size={18} className={`transition-transform ${state.isDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Dropdown Options */}
                  {state.isDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-300 rounded-lg shadow-lg z-10 max-h-64 overflow-y-auto">
                      {state.users.length > 0 ? (
                        state.users.map(user => (
                          <button
                            key={user.id}
                            onClick={() => handleSelectUser(user)}
                            className="w-full text-left px-4 py-2 hover:bg-blue-50 border-b border-slate-200 last:border-0 transition-colors"
                          >
                            <div className="font-semibold text-slate-900">{user.name}</div>
                            <div className="text-xs text-slate-600">
                              #{user.id} • {user.role.name} • {user.email}
                            </div>
                          </button>
                        ))
                      ) : (
                        <div className="px-4 py-3 text-slate-500 text-sm">No users available</div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* User Info (when selected) */}
              {state.selectedUser && (
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-blue-600 font-semibold">User ID</p>
                      <p className="text-blue-900">#{state.selectedUser.id}</p>
                    </div>
                    <div>
                      <p className="text-blue-600 font-semibold">Name</p>
                      <p className="text-blue-900">{state.selectedUser.name}</p>
                    </div>
                    <div>
                      <p className="text-blue-600 font-semibold">Role</p>
                      <p className="text-blue-900">{state.selectedUser.role.name}</p>
                    </div>
                    <div>
                      <p className="text-blue-600 font-semibold">Email</p>
                      <p className="text-blue-900 text-xs truncate">{state.selectedUser.email}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Permissions Multi-Select */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Select Permissions <span className="text-red-500">*</span>
                </label>
                <div className="space-y-2 max-h-64 overflow-y-auto border border-slate-300 rounded-lg p-4 bg-white">
                  {state.permissions.length > 0 ? (
                    state.permissions.map(permission => (
                      <label
                        key={permission.id}
                        className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 p-2 rounded transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={state.selectedPermissions.includes(permission.id)}
                          onChange={() => handleTogglePermission(permission.id)}
                          className="rounded cursor-pointer w-4 h-4"
                        />
                        <div className="flex-1">
                          <span className="text-sm font-medium text-slate-900">{permission.name}</span>
                          {permission.description && (
                            <p className="text-xs text-slate-500">
                              {Array.isArray(permission.description)
                                ? permission.description.join(', ')
                                : permission.description}
                            </p>
                          )}
                        </div>
                      </label>
                    ))
                  ) : (
                    <p className="text-slate-500 text-sm py-4">No permissions available</p>
                  )}
                </div>
              </div>

              {/* Selected Summary */}
              {state.selectedPermissions.length > 0 && (
                <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                  <p className="text-sm font-semibold text-green-900 mb-2">
                    Selected: {state.selectedPermissions.length} permission{state.selectedPermissions.length !== 1 ? 's' : ''}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {state.permissions
                      .filter(p => state.selectedPermissions.includes(p.id))
                      .map(p => (
                        <span key={p.id} className="px-2 py-1 bg-green-200 text-green-900 text-xs rounded">
                          {p.name}
                        </span>
                      ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2 pt-4 border-t sticky bottom-0 bg-white">
                <button
                  onClick={handleCloseModal}
                  className="flex-1 px-4 py-2 bg-slate-300 text-slate-900 rounded-lg hover:bg-slate-400 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAssignPermissions}
                  disabled={state.isSubmitting || !state.selectedUser || state.selectedPermissions.length === 0}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  {state.isSubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Assigning...
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      Assign Permissions
                    </>
                  )}
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AdminRolesActivity;