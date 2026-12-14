import { z } from "zod";

export const EGYPT_GOVERNORATES = [
  { value: "Cairo", ar: "القاهرة", en: "Cairo" },
  { value: "Giza", ar: "الجيزة", en: "Giza" },
  { value: "Alexandria", ar: "الإسكندرية", en: "Alexandria" },
  { value: "Qalyubia", ar: "القليوبية", en: "Qalyubia" },
  { value: "Dakahlia", ar: "الدقهلية", en: "Dakahlia" },
  { value: "Sharqia", ar: "الشرقية", en: "Sharqia" },
  { value: "Gharbia", ar: "الغربية", en: "Gharbia" },
  { value: "Menoufia", ar: "المنوفية", en: "Menoufia" },
  { value: "Beheira", ar: "البحيرة", en: "Beheira" },
  { value: "Kafr El Sheikh", ar: "كفر الشيخ", en: "Kafr El Sheikh" },
  { value: "Damietta", ar: "دمياط", en: "Damietta" },
  { value: "Port Said", ar: "بورسعيد", en: "Port Said" },
  { value: "Ismailia", ar: "الإسماعيلية", en: "Ismailia" },
  { value: "Suez", ar: "السويس", en: "Suez" },
  { value: "Fayoum", ar: "الفيوم", en: "Fayoum" },
  { value: "Beni Suef", ar: "بني سويف", en: "Beni Suef" },
  { value: "Minya", ar: "المنيا", en: "Minya" },
  { value: "Assiut", ar: "أسيوط", en: "Assiut" },
  { value: "Sohag", ar: "سوهاج", en: "Sohag" },
  { value: "Qena", ar: "قنا", en: "Qena" },
  { value: "Luxor", ar: "الأقصر", en: "Luxor" },
  { value: "Aswan", ar: "أسوان", en: "Aswan" },
  { value: "Red Sea", ar: "البحر الأحمر", en: "Red Sea" },
  { value: "Matrouh", ar: "مطروح", en: "Matrouh" },
  { value: "New Valley", ar: "الوادي الجديد", en: "New Valley" },
  { value: "North Sinai", ar: "شمال سيناء", en: "North Sinai" },
  { value: "South Sinai", ar: "جنوب سيناء", en: "South Sinai" },
] as const;

export const EGYPT_PHONE_REGEX = /^01[0125][0-9]{8}$/;

export const checkoutFormSchema = z.object({
  shippingName: z.string().trim().min(3).max(100),
  shippingPhone: z
    .string()
    .trim()
    .regex(EGYPT_PHONE_REGEX, "Invalid Egyptian mobile number (e.g., 01012345678)"),
  shippingEmail: z
    .string()
    .trim()
    .email()
    .optional()
    .or(z.literal("")),
  shippingGovernorate: z.string().trim().min(2).max(60),
  shippingCity: z.string().trim().min(2).max(80),
  shippingAddress: z.string().trim().min(6).max(300),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

export const placeOrderPayloadSchema = checkoutFormSchema.extend({
  items: z
    .array(
      z.object({
        variant_id: z.string().uuid(),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1),
  couponCode: z.string().trim().max(50).optional().nullable(),
  idempotencyKey: z.string().trim().min(8).max(120),
});

export type PlaceOrderPayload = z.infer<typeof placeOrderPayloadSchema>;