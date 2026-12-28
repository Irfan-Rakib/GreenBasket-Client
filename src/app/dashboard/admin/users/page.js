"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import Link from "next/link";
import { Users, Shield, Trash2, Edit2, Clock } from "lucide-react";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  useEffect(() => {
    const suffix = search ? `?search=${encodeURIComponent(search)}` : "";
    apiFetch(`/api/admin/users${suffix}`).then((d) => {
      setUsers(d.data.users || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [search]);

  const banUser = async (id, isBanned) => {
    await apiFetch(`/api/admin/users/${id}/ban`, {
      method: "PATCH",
      body: JSON.stringify({ isBanned: !isBanned }),
    });
    window.location.reload();
  };

  const promoteUser = async (id) => {
    if (!confirm("Promote this user to an approved seller?")) return;
    await apiFetch(`/api/admin/users/${id}/promote`, { method: "PATCH", body: JSON.stringify({}) });
    window.location.reload();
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
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md mb-4 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none text-sm"
        />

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
                      <button onClick={() => banUser(u._id, !!u.isBanned)} className="text-xs px-3 py-1 rounded border border-gray-300 text-gray-700 hover:bg-gray-100">
                        {u.isBanned ? "Unban" : "Ban"}
                      </button>
                      {u.role === "user" && (
                        <button onClick={() => promoteUser(u._id)} className="ml-2 text-xs px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700">Promote to Seller</button>
                      )}
                    </td>
                  </tr>
                ))}
                {(users || []).length === 0 && (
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
