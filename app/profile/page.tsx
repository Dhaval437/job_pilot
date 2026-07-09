import { ProfileClientWrapper } from "@/components/profile/ProfileClientWrapper";
import { Navbar } from "@/components/layout/Navbar";
import { createInsForgeServerClient } from "@/lib/insforge/server";
import { redirect } from "next/navigation";

export default async function ProfilePage() {
  const insforge = await createInsForgeServerClient();
  const { data: { user }, error: userError } = await insforge.auth.getCurrentUser();

  if (userError || !user) {
    redirect("/login");
  }

  const { data: profile } = await insforge.database
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return (
    <>
      <Navbar />
      <div className="w-full max-w-[1440px] mx-auto px-6 py-8 md:py-12 flex flex-col gap-8">
        <ProfileClientWrapper initialProfile={profile || {}} />
      </div>
    </>
  );
}
