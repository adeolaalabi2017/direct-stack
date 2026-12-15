import { ProfileForm } from "@/components/ProfileForm";
import { requireUser } from "@/lib/auth";

export default async function ProfilePage() {
  const user = await requireUser();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">
          Profile Settings
        </h1>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          Update your display name and profile avatar.
        </p>
      </div>

      <ProfileForm
        initialName={user.name}
        initialImage={user.image || ""}
        email={user.email}
        role={user.role}
      />
    </div>
  );
}
