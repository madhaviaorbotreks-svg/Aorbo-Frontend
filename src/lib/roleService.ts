import { apiCall } from "./api";
interface CreateUserPayload {
    name: string;
    email: string;
    password: string;
    role: string;
    prefix: string;
}

interface ApiResponse<T = any> {
    success: boolean;
    message: string;
    data: T;
}

export const apiRole = {
    login: (email = "", password = "", role_id = "") =>
        apiCall("/api/admin/user_register/login", {
            method: "POST",
            body: JSON.stringify({ email, password, role_id }),
        }),
    logout: () =>
        apiCall("/api/vendor/auth/logout", {
            method: "POST",
        }),
    getProfile: () => apiCall("/api/vendor/auth/profile"),
    roleList: (params = {}) => {
        return apiCall(`/api/admin/role`);
    },
    userList: (params = {}) => {
        return apiCall(`/api/admin/user_register`);
    },
    createUser: (data = {}) =>
        apiCall("/api/admin/user_register", {
            method: "POST", body: JSON.stringify(data),
        }),
    deleteUser: (id: number) => apiCall(`/api/admin/user_register/${id}`, { method: "DELETE" }),
    supportDashboard: (id: number, params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/admin/support_dashboard/get_report/${id}${queryString ? `?${queryString}` : ""}`
        );
    },
    newSupportDashboard: (id: number, params = {}) => {
        const agentIds = params.performance_agent_id;
        const cleanParams = { ...params };
        delete cleanParams.performance_agent_id;

        const queryString = new URLSearchParams(cleanParams).toString();
        const baseUrl = `/api/admin/support_dashboard/get_teamreport/${id}${queryString ? `?${queryString}` : ""}`;

        const finalUrl = agentIds
            ? `${baseUrl}${queryString ? '&' : '?'}performance_agent_id=${agentIds}`
            : baseUrl;

        return apiCall(finalUrl);
    },

    moveAssignee: (data: any) =>
        apiCall(`/api/admin/assign_task/`, {
            method: "PUT",
            body: JSON.stringify(data),
        }),
    updateStatus: (id: string, data: any) =>
        apiCall(`/api/admin/support_dashboard/update_status/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        }),
    getHistory: (id: number) => {
        return apiCall(
            `/api/admin/support_dashboard/history/${id}`
        );
    },
    createComment: (id: string, data = {}) =>
        apiCall(`/api/admin/support_dashboard/add_comment/${id}`, {
            method: "POST", body: JSON.stringify(data),
        }),
    getTicket: (id: string, params = {}) => {
        return apiCall(`/api/admin/support_dashboard/get_ticket/${id}`);
    },
    addPermission: (data={}) =>{
        return apiCall('/api/admin/permission/', {
            method: "POST", body: JSON.stringify(data),
        });
    },
    updatePermission: (id:string, data={}) => {
        return apiCall(`/api/admin/permission/${id}`, {
            method: "PUT", body: JSON.stringify(data),
        });
    },
    getPermission: () => {
        return apiCall('/api/admin/permission/');
    },
    getPermissionByID: (id:string) => {
        return apiCall(`/api/admin/permission/${id}`);
    },
    deletePermission: (id:string) => {
        return apiCall(`/api/admin/permission/${id}`,{
            method: "DELETE"
        });
    },

    getUserPermission: (id:string) =>{
        return apiCall(`/api/admin/role-permission/user/${id}`);
    },
    getAllUSer: () =>{
        return apiCall(`/api/admin/permission/all/all-user-permissions`);
    },
    assignPermission: (data={}) =>{
        return apiCall('/api/admin/permission/assign', {
            method: "POST", body: JSON.stringify(data),
        });
    },
    updateAssignPermission: (data={}) =>{
        return apiCall('/api/admin/permission/per/updatedata', {
            method: "PUT", body: JSON.stringify(data),
        });
    },
    // removePermission: (id:string, userID:string) => {
    //     return apiCall(`/api/admin/permission/remove/${id}/${userID}`,{
    //         method: "DELETE"
    //     });
    // },
    removeAllPermission: (id:string) => {
        return apiCall(`/api/admin/permission/remove-all/${id}`,{
            method: "DELETE"
        });
    }
};
