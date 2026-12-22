"use client";

import { useMutation } from "@tanstack/react-query";
import { useRef, useState, type FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";
import { fieldErrors, profileSchema, type FieldErrors, type ProfileInput } from "@/lib/validation";
import { MAX_IMAGE_MB } from "@/lib/vehicleForm";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

export default function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null; // the dashboard layout's <RequireAuth> guarantees a user
  return <ProfileForm user={user} />;
}

function ProfileForm({ user }: { user: User }) {
  const { setUser } = useAuth();
  const fileInput = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<ProfileInput>({ name: user.name, photo: user.photo });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [photoMessage, setPhotoMessage] = useState("");
  const [saved, setSaved] = useState(false);

  const changed = form.name.trim() !== user.name || form.photo !== user.photo;

  // Step 1 for a photo: upload the file, get back its Cloudinary URL. Nothing is saved yet.
  const upload = useMutation({
    mutationFn: (file: File) => {
      const body = new FormData();
      body.append("image", file);
      return api<{ url: string }>("/uploads/avatar", { method: "POST", body });
    },
    onSuccess: ({ data }) => setForm((f) => ({ ...f, photo: data.url })),
    onError: (err) => setPhotoMessage(err.message),
  });

  // Step 2: save name and photo URL on the profile
  const save = useMutation({
    mutationFn: (input: ProfileInput) => api<User>("/users/me", { method: "PATCH", body: input }),
    onSuccess: ({ data }) => {
      setUser(data); // the navbar and sidebar show the new name right away
      setSaved(true);
    },
  });

  function pickPhoto(file: File | undefined) {
    setPhotoMessage("");
    if (!file) return;
    // Quick checks before uploading; the server checks the same again
    if (!ALLOWED.includes(file.type)) return setPhotoMessage("Only JPG, PNG or WebP");
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) return setPhotoMessage(`The photo must be ${MAX_IMAGE_MB} MB or smaller`);
    upload.mutate(file);
    if (fileInput.current) fileInput.current.value = "";
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaved(false);
    const parsed = profileSchema.safeParse(form);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    save.mutate(parsed.data);
  }

  return (
    <div className="flex max-w-xl flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold">Profile</h1>
        <p className="text-sm text-gray-500">Your name and photo, as owners and customers see them.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 rounded-2xl border border-gray-200 bg-white p-5">
        <div className="flex items-center gap-4">
          <Avatar name={form.name || user.name} photo={form.photo} size="size-20 text-2xl" />
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="secondary" loading={upload.isPending} onClick={() => fileInput.current?.click()}>
                {form.photo ? "Change photo" : "Upload photo"}
              </Button>
              {form.photo && (
                <Button type="button" variant="secondary" className="text-red-600" onClick={() => setForm((f) => ({ ...f, photo: "" }))}>
                  Remove
                </Button>
              )}
            </div>
            <p className="text-xs text-gray-500">JPG, PNG or WebP, up to {MAX_IMAGE_MB} MB</p>
          </div>
          <input ref={fileInput} type="file" accept={ALLOWED.join(",")} hidden onChange={(e) => pickPhoto(e.target.files?.[0])} />
        </div>
        {(photoMessage || errors.photo) && <p className="-mt-3 text-sm text-red-600">{photoMessage || errors.photo?.[0]}</p>}

        <Input
          label="Name"
          name="name"
          value={form.name}
          onChange={(e) => {
            setForm((f) => ({ ...f, name: e.target.value }));
            setSaved(false);
          }}
          error={errors.name}
        />

        {/* Read-only: changing these needs more than a form (email ownership, an admin decision) */}
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-gray-500">Email</dt>
            <dd className="truncate font-medium">{user.email}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Role</dt>
            <dd className="font-medium capitalize">{user.role}</dd>
          </div>
        </dl>

        {save.isError && <p role="alert" className="text-sm text-red-600">{save.error.message}</p>}
        {saved && !changed && <p role="status" className="text-sm text-emerald-700">✓ Profile saved</p>}

        <Button type="submit" loading={save.isPending} disabled={!changed || upload.isPending} className="self-start">
          Save changes
        </Button>
      </form>
    </div>
  );
}
