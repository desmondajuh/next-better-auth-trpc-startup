"use client";

import {
  useForm,
} from "react-hook-form";

import {
  zodResolver,
} from "@hookform/resolvers/zod";

import {
  useTRPC,
} from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useQueryClient, useQuery, useMutation } from '@tanstack/react-query';
import { updateProfileSchema } from "../types/schema";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function ProfileForm() {
    const router = useRouter();
   const api = useTRPC();
   const queryClient = useQueryClient();

//   const profiles = api.account.getProfile.useQuery();
    const profile = useQuery(api.account.getProfile.queryOptions());

//   const update =
//     api.account.updateProfile.useMutation({
//       onSuccess() {
//         utils.account.getProfile.invalidate();
//       },
//     });

const update = useMutation( api.account.updateProfile.mutationOptions({
    onError:(error)=> toast("Error updating data!", {
        description: "Error:" + error.message,
    }),
    onSuccess: ()=> router.push("/dashboard")
})

);

//     const update = useMutation({
//   ...api.account.updateProfile.mutationOptions(),
//   async onSuccess() {
//     await queryClient.invalidateQueries(
//       api.account.getProfile.pathFilter()
//     );
//   },
// });

  const form = useForm({
    resolver:
      zodResolver(
        updateProfileSchema
      ),

    values: {
      name: profile.data?.name ?? "",
    //   username: profile.data?.username ?? "",
    },
  });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(
          (values) =>
            update.mutate(
              values
            )
        )}
        className="space-y-6"
      >
        {/* shadcn fields */}

        <Button
          disabled={
            update.isPending
          }
        >
          Save Changes
        </Button>
      </form>
    </Form>
  );
}