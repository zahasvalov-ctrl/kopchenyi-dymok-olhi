import { getSessionUser } from "@/lib/auth";
import { ProfileClient } from "@/components/ProfileClient";
export default async function ProfilePage() { const user = await getSessionUser(); return <ProfileClient initialUser={user}/>; }
