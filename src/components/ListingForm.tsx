"use client";

import { useRouter } from "next/navigation";
import { Loader2, Upload } from "lucide-react";
import { useState, useTransition, type ChangeEvent, type FormEvent } from "react";
import { createListingAction, updateListingAction } from "@/actions/listings";

interface CategoryOption {
  id: string;
  name: string;
  type: "BUSINESS" | "SAAS" | "SERVICE" | null;
}

interface ListingFormProps {
  categories: CategoryOption[];
  initialData?: {
    id: string;
    title: string;
    type: "BUSINESS" | "SAAS" | "SERVICE";
    categoryId: string;
    tagline: string;
    description: string;
    websiteUrl: string | null;
    pricingModel: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    country: string | null;
    logoUrl: string | null;
    coverImageUrl: string | null;
    tags: { name: string }[];
  };
}

const inputCls =
  "mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3.5 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--ring)] focus:bg-[var(--panel)] focus:outline-none";

export function ListingForm({ categories, initialData }: ListingFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialData);

  const [title, setTitle] = useState(initialData?.title || "");
  const [type, setType] = useState<"BUSINESS" | "SAAS" | "SERVICE">(
    initialData?.type || "SAAS"
  );
  const [categoryId, setCategoryId] = useState(
    initialData?.categoryId || categories[0]?.id || ""
  );
  const [tagline, setTagline] = useState(initialData?.tagline || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [websiteUrl, setWebsiteUrl] = useState(initialData?.websiteUrl || "");
  const [pricingModel, setPricingModel] = useState(initialData?.pricingModel || "");
  const [email, setEmail] = useState(initialData?.email || "");
  const [phone, setPhone] = useState(initialData?.phone || "");
  const [address, setAddress] = useState(initialData?.address || "");
  const [city, setCity] = useState(initialData?.city || "");
  const [state, setState] = useState(initialData?.state || "");
  const [country, setCountry] = useState(initialData?.country || "");
  const [logoUrl, setLogoUrl] = useState(initialData?.logoUrl || "");
  const [coverImageUrl, setCoverImageUrl] = useState(initialData?.coverImageUrl || "");
  const [tagsInput, setTagsInput] = useState(
    initialData?.tags.map((t) => t.name).join(", ") || ""
  );

  const [uploadingField, setUploadingField] = useState<"logo" | "cover" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleFileUpload(
    e: ChangeEvent<HTMLInputElement>,
    field: "logo" | "cover"
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingField(field);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "listings");

      const res = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
      });

      const payload = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !payload.url) {
        throw new Error(payload.error || "Upload failed");
      }

      if (field === "logo") {
        setLogoUrl(payload.url);
      } else {
        setCoverImageUrl(payload.url);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploadingField(null);
    }
  }

  function submitForm(saveAsDraft: boolean) {
    setError(null);
    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title,
      type,
      categoryId,
      tagline,
      description,
      websiteUrl,
      pricingModel,
      email,
      phone,
      address,
      city,
      state,
      country,
      logoUrl,
      coverImageUrl,
      tags,
      saveAsDraft,
    };

    startTransition(async () => {
      const res =
        isEditing && initialData
          ? await updateListingAction(initialData.id, payload)
          : await createListingAction(payload);

      if (!res.ok) {
        setError(res.error);
        return;
      }

      router.push("/dashboard/listings");
      router.refresh();
    });
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    submitForm(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-500">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-6 space-y-5">
        <h2 className="font-display text-base font-semibold text-[var(--foreground)]">
          Core Details
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--foreground)]">
              Listing Name *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. PulseDeploy or Northstar Studio"
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--foreground)]">
              Directory Type *
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as "BUSINESS" | "SAAS" | "SERVICE")}
              className={inputCls}
            >
              <option value="SAAS">SaaS & Software Tool</option>
              <option value="BUSINESS">Business / B2B Agency</option>
              <option value="SERVICE">Local Service Provider</option>
            </select>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--foreground)]">
              Category *
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={inputCls}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--foreground)]">
              Pricing Model
            </label>
            <input
              type="text"
              value={pricingModel}
              onChange={(e) => setPricingModel(e.target.value)}
              placeholder="e.g. Freemium · From $19/mo"
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--foreground)]">
            Tagline *{" "}
            <span className="font-normal text-[var(--muted-foreground)]">
              (10–160 characters)
            </span>
          </label>
          <input
            type="text"
            required
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="One crisp sentence summarizing what you offer"
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--foreground)]">
            Full Description *
          </label>
          <textarea
            rows={5}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe key capabilities, service areas, ideal customers, and differentiators..."
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--foreground)]">
            Tags{" "}
            <span className="font-normal text-[var(--muted-foreground)]">
              (comma-separated, up to 8)
            </span>
          </label>
          <input
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="API Ready, Remote, Verified, Freemium"
            className={inputCls}
          />
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-6 space-y-5">
        <h2 className="font-display text-base font-semibold text-[var(--foreground)]">
          Contact & Location
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--foreground)]">
              Website URL
            </label>
            <input
              type="url"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://example.com"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--foreground)]">
              Contact Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hello@example.com"
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--foreground)]">
              Phone
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 010-2000"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--foreground)]">
              Street Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="120 Market St, Suite 400"
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-[var(--foreground)]">City</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="San Francisco"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--foreground)]">
              State / Region
            </label>
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              placeholder="CA"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--foreground)]">
              Country
            </label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="USA"
              className={inputCls}
            />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-6 space-y-5">
        <h2 className="font-display text-base font-semibold text-[var(--foreground)]">
          Media & Branding
        </h2>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--foreground)]">
              Logo Image
            </label>
            <div className="mt-2 flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-medium text-[var(--foreground)] hover:border-[var(--ring)]">
                {uploadingField === "logo" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>Upload Logo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, "logo")}
                  className="hidden"
                />
              </label>
              {logoUrl && (
                <img
                  src={logoUrl}
                  alt="Logo preview"
                  className="h-9 w-9 rounded-lg border border-[var(--border)] object-cover"
                />
              )}
            </div>
            <input
              type="text"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="Or paste an image URL"
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--foreground)]">
              Cover Image
            </label>
            <div className="mt-2 flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-medium text-[var(--foreground)] hover:border-[var(--ring)]">
                {uploadingField === "cover" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>Upload Cover</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, "cover")}
                  className="hidden"
                />
              </label>
              {coverImageUrl && (
                <img
                  src={coverImageUrl}
                  alt="Cover preview"
                  className="h-9 w-16 rounded-lg border border-[var(--border)] object-cover"
                />
              )}
            </div>
            <input
              type="text"
              value={coverImageUrl}
              onChange={(e) => setCoverImageUrl(e.target.value)}
              placeholder="Or paste an image URL"
              className={inputCls}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          disabled={isPending}
          onClick={() => submitForm(true)}
          className="rounded-lg border border-[var(--border)] bg-[var(--panel)] px-4 py-2 text-xs font-medium text-[var(--foreground)] transition hover:border-[var(--ring)] disabled:opacity-50"
        >
          Save as Draft
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-[var(--primary)] px-5 py-2 text-xs font-semibold text-[var(--primary-foreground)] transition hover:bg-[var(--primary-hover)] disabled:opacity-50"
        >
          {isPending
            ? "Saving..."
            : isEditing
              ? "Save & Submit"
              : "Submit for Review"}
        </button>
      </div>
    </form>
  );
}
