import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AdminUserDetail } from "@/components/AdminUserDetail";
export default async function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) { const user = await getSessionUser(); if (!user || user.role !== "ADMIN") redirect("/profile?auth=login"); return <AdminUserDetail id={(await params).id}/>; }
