"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import Link from "next/link";
import { Users, Shield, Trash2, Edit2, Clock } from "lucide-react";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (role) params.set("role", role);
    const query = params.toString();
    apiFetch(`/api/admin/users${query ? `?${query}` : ""}`)
      .then((d) => setUsers(d.data.users || []))
      .catch((err) => setError(err.data?.message || "User accounts could not be loaded."))
      .finally(() => setLoading(false));
  }, [search, role]);

  const banUser = async (id, isBanned) => {
    setBusyId(id);
    setError("");
    setNotice("");
    try {
      const response = await apiFetch(`/api/admin/users/${id}/ban`, {
        method: "PATCH",
        body: JSON.stringify({ isBanned: !isBanned }),
      });
      setUsers((current) => current.map((user) => user._id === id ? response.data : user));
      setNotice(response.data.isBanned ? "Account deactivated." : "Account activated.");
    } catch (err) {
      setError(err.data?.message || "The account status could not be updated.");
    } finally {
      setBusyId("");
    }
  };

  const promoteUser = async (id) => {
    if (!confirm("Promote this user to an approved seller?")) return;
    setBusyId(id);
    setError("");
    setNotice("");
    try {
      const response = await apiFetch(`/api/admin/users/${id}/promote`, { method: "PATCH", body: JSON.stringify({}) });
      setUsers((current) => role === "user"
        ? current.filter((user) => user._id !== id)
        : current.map((user) => user._id === id ? response.data : user));
      setNotice("Store manager access granted.");
    } catch (err) {
      setError(err.data?.message || "The account role could not be updated.");
    } finally {
      setBusyId("");
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Manage Users</h1>
          <Link href="/dashboard/admin" className="text-sm text-green-600 hover:underline">← Back</Link>
        </div>

        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => {
            setLoading(true);
            setError("");
            setSearch(e.target.value);
          }}
          className="w-full max-w-md mb-4 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none text-sm"
        />
        <select value={role} onChange={(event) => {
          setLoading(true);
          setError("");
          setRole(event.target.value);
        }} aria-label="Filter accounts by role" className="mb-4 ml-0 w-full max-w-xs rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm sm:ml-3">
          <option value="">All accounts</option>
          <option value="user">Customers</option>
          <option value="seller">Store managers</option>
          <option value="admin">Administrators</option>
        </select>

        {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        {notice && <p role="status" className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{notice}</p>}

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Name</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Email</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Role</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Status</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(users || []).map((u) => (
                  <tr key={u._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900 font-medium">{u.name}</td>
                    <td className="px-4 py-3 text-gray-700">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${u.role === "admin" ? "bg-purple-100 text-purple-700" : u.role === "seller" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-700"}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${u.isBanned ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                        {u.isBanned ? "Banned" : "Active"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button disabled={busyId === u._id} onClick={() => banUser(u._id, !!u.isBanned)} className="text-xs px-3 py-1 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-50">
                        {busyId === u._id ? "Saving…" : u.role === "seller" ? (u.isBanned ? "Activate manager" : "Deactivate manager") : (u.isBanned ? "Unban" : "Ban")}
                      </button>
                      {u.role === "user" && (
                        <button disabled={busyId === u._id} onClick={() => promoteUser(u._id)} className="ml-2 text-xs px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-50">Promote to manager</button>
                      )}
                    </td>
                  </tr>
                ))}
                {!loading && (users || []).length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No users found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
