import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AdminClient } from "@/components/AdminClient";
export default async function AdminPage() { const user = await getSessionUser(); if (!user || user.role !== "ADMIN") redirect("/profile?auth=login&next=/admin"); return <AdminClient/>; }
