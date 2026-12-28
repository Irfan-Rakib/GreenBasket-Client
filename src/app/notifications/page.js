"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Bell, ArrowRight, Check2 } from "lucide-react";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/notifications/").then((d) => {
      setNotifications(d.data.notifications || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const markRead = async (id) => {
    await apiFetch(`/api/notifications/${id}/read`, { method: "PATCH" });
    setNotifications(notifications.map((n) => n._id === id ? { ...n, read: true } : n));
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          {(notifications || []).length > 0 ? (
            <div className="divide-y divide-gray-100">
              {(notifications || []).map((n) => (
                <div key={n._id} className="p-4 flex justify-between items-start group hover:bg-gray-50 cursor-pointer" onClick={() => markRead(n._id)}>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded ${n.type === "approval" ? "bg-green-100 text-green-700" : n.type === "rejection" ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"}`}>
                        {n.type}
                      </span>
                      {!n.read && <span className="w-2 h-2 rounded-full bg-green-600"></span>}
                    </div>
                    <h3 className="font-medium text-gray-900">{n.message}</h3>
                    <p className="text-sm text-gray-500">{new Date(n.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">No notifications</h3>
              <p className="text-gray-500">You are all caught up.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
