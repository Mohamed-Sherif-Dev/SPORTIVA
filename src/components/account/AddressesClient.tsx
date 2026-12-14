"use client";

import { useState, useTransition, type FormEvent } from "react";
import { MapPin, Plus, Star, Trash2 } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { EGYPT_GOVERNORATES } from "@/lib/validations/checkout";
import {
  createAddressAction,
  deleteAddressAction,
  setDefaultAddressAction,
} from "@/actions/account";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export interface AddressItem {
  id: string;
  label: string | null;
  recipient_name: string;
  phone: string;
  governorate: string;
  city: string;
  street_address: string;
  is_default: boolean;
}

interface AddressesClientProps {
  locale: Locale;
  addresses: AddressItem[];
}

export function AddressesClient({ locale, addresses }: AddressesClientProps) {
  const [showForm, setShowForm] = useState(false);
  const [label, setLabel] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const [governorate, setGovernorate] = useState("Cairo");
  const [city, setCity] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [isDefault, setIsDefault] = useState(addresses.length === 0);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await createAddressAction({
        label,
        recipientName,
        phone,
        governorate,
        city,
        streetAddress,
        isDefault,
      });

      if (!res.success) {
        setError(res.error ?? "Failed to save address.");
        return;
      }

      setShowForm(false);
      setLabel("");
      setRecipientName("");
      setPhone("");
      setCity("");
      setStreetAddress("");
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-black text-charcoal">
          {locale === "ar" ? "العناوين المحفوظة" : "Saved Addresses"}
        </h1>
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() => setShowForm((v) => !v)}
        >
          <Plus className="h-4 w-4" />
          <span>{locale === "ar" ? "عنوان جديد" : "Add Address"}</span>
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-border bg-white p-6 space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={locale === "ar" ? "التسمية (مثال: المنزل)" : "Label (e.g. Home)"}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
            <Input
              label={locale === "ar" ? "اسم المستلم" : "Recipient Name"}
              required
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label={locale === "ar" ? "رقم الهاتف" : "Phone"}
              required
              placeholder="01012345678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-charcoal">
                {locale === "ar" ? "المحافظة" : "Governorate"}
              </label>
              <select
                value={governorate}
                onChange={(e) => setGovernorate(e.target.value)}
                className="flex h-11 w-full rounded-xl border border-border bg-white px-3 text-sm text-charcoal"
              >
                {EGYPT_GOVERNORATES.map((g) => (
                  <option key={g.value} value={g.value}>
                    {locale === "ar" ? g.ar : g.en}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label={locale === "ar" ? "المدينة / المنطقة" : "City"}
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          <Input
            label={locale === "ar" ? "العنوان التفصيلي" : "Street Address"}
            required
            value={streetAddress}
            onChange={(e) => setStreetAddress(e.target.value)}
          />

          <label className="flex items-center gap-2 text-sm font-medium text-charcoal cursor-pointer">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="h-4 w-4 accent-charcoal"
            />
            <span>
              {locale === "ar" ? "تعيين كعنوان افتراضي" : "Set as default address"}
            </span>
          </label>

          {error && (
            <p className="text-xs font-semibold text-red-600">{error}</p>
          )}

          <div className="flex gap-3">
            <Button type="submit" variant="accent" isLoading={isPending}>
              {locale === "ar" ? "حفظ العنوان" : "Save Address"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowForm(false)}
            >
              {locale === "ar" ? "إلغاء" : "Cancel"}
            </Button>
          </div>
        </form>
      )}

      {addresses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/40 px-6 py-14 text-center">
          <MapPin className="mb-3 h-9 w-9 text-muted" />
          <p className="text-sm font-semibold text-muted">
            {locale === "ar"
              ? "لا توجد عناوين محفوظة بعد."
              : "No saved addresses yet."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="flex flex-col justify-between rounded-2xl border border-border bg-white p-5 space-y-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-black text-charcoal">
                    {addr.label || addr.recipient_name}
                  </span>
                  {addr.is_default && (
                    <Badge variant="lime">
                      {locale === "ar" ? "افتراضي" : "Default"}
                    </Badge>
                  )}
                </div>
                <p className="text-xs font-semibold text-charcoal">
                  {addr.recipient_name} • {addr.phone}
                </p>
                <p className="text-xs text-muted">
                  {addr.street_address}, {addr.city}, {addr.governorate}
                </p>
              </div>

              <div className="flex items-center gap-2 border-t border-border pt-3">
                {!addr.is_default && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(async () => {
                        await setDefaultAddressAction(addr.id);
                      })
                    }
                  >
                    <Star className="h-3.5 w-3.5" />
                    <span>
                      {locale === "ar" ? "تعيين كافتراضي" : "Make Default"}
                    </span>
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(async () => {
                      await deleteAddressAction(addr.id);
                    })
                  }
                  className="text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{locale === "ar" ? "حذف" : "Delete"}</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}