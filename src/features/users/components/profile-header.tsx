// profile-header.tsx

import { Avatar,
AvatarFallback,
AvatarImage }
from "@/components/ui/avatar";
import { User } from "@/lib/auth";

export function ProfileHeader({
  user,
}: {
  user: User;
}) {
  return (
    <div className="rounded-xl border p-6">
      <div className="flex items-center gap-4">

        <Avatar className="size-20">
          <AvatarImage
            src={user.image ?? ""}
          />

          <AvatarFallback>
            {user.name[0]}
          </AvatarFallback>
        </Avatar>

        <div>
          <h1 className="text-2xl font-bold">
            {user.name}
          </h1>

          <p className="text-muted-foreground">
            {user.email}
          </p>
        </div>
      </div>
    </div>
  );
}