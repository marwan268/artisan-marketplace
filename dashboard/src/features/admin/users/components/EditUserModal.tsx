import { LoaderCircle } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { UserEditFormValues } from "@/features/admin/users/constants";
import type { AdminUser } from "@/services/api/users";

interface EditUserModalProps {
  user: AdminUser | null;
  form: UseFormReturn<UserEditFormValues>;
  isSubmitting: boolean;
  onCancel: () => void;
  onSubmit: (values: UserEditFormValues) => Promise<void>;
}

function EditUserModal({
  user,
  form,
  isSubmitting,
  onCancel,
  onSubmit,
}: EditUserModalProps) {
  if (!user) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-lg rounded-xl border bg-background p-5 shadow-2xl">
        <h3 className="text-lg font-semibold">Edit user</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Update profile and access for {user.firstName} {user.lastName}.
        </p>

        <form className="mt-4 space-y-3" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="edit-user-first-name" className="text-sm font-medium">
                First name
              </label>
              <Input id="edit-user-first-name" {...form.register("firstName")} />
              {form.formState.errors.firstName && (
                <p className="text-xs text-destructive">{form.formState.errors.firstName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="edit-user-last-name" className="text-sm font-medium">
                Last name
              </label>
              <Input id="edit-user-last-name" {...form.register("lastName")} />
              {form.formState.errors.lastName && (
                <p className="text-xs text-destructive">{form.formState.errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="edit-user-email" className="text-sm font-medium">
              Email
            </label>
            <Input id="edit-user-email" type="email" {...form.register("email")} />
            {form.formState.errors.email && (
              <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="edit-user-role" className="text-sm font-medium">
                Role
              </label>
              <select
                id="edit-user-role"
                className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-[3px]"
                {...form.register("role")}
              >
                <option value="user">User</option>
                <option value="artisan">Artisan</option>
                <option value="admin">Admin</option>
              </select>
              {form.formState.errors.role && (
                <p className="text-xs text-destructive">{form.formState.errors.role.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="edit-user-verified" className="text-sm font-medium">
                Email status
              </label>
              <select
                id="edit-user-verified"
                className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-[3px]"
                value={form.watch("isVerified") ? "true" : "false"}
                onChange={(event) => form.setValue("isVerified", event.target.value === "true")}
              >
                <option value="true">Verified</option>
                <option value="false">Unverified</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <LoaderCircle className="size-4 animate-spin" />}
              Save changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditUserModal;
