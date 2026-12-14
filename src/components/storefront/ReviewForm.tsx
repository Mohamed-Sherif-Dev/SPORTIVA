"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { submitReviewAction } from "@/actions/account";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface ReviewFormProps {
  locale: Locale;
  productId: string;
  productSlug: string;
  isAuthenticated: boolean;
}

export function ReviewForm({
  locale,
  productId,
  productSlug,
  isAuthenticated,
}: ReviewFormProps) {
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!isAuthenticated) {
    return (
      <div className="rounded-2xl border border-border bg-surface/50 p-5 text-sm text-muted">
        {locale === "ar" ? "يرجى " : "Please "}
        <Link
          href={`/login?next=/products/${productSlug}`}
          className="font-bold text-charcoal underline"
        >
          {locale === "ar" ? "تسجيل الدخول" : "sign in"}
        </Link>
        {locale === "ar"
          ? " لإضافة تقييمك لهذا المنتج."
          : " to leave a review for this product."}
      </div>
    );
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus(null);

    startTransition(async () => {
      const res = await submitReviewAction({
        productId,
        productSlug,
        rating,
        title,
        comment,
      });

      if (res.success) {
        setTitle("");
        setComment("");
        setStatus({
          type: "success",
          text:
            locale === "ar"
              ? "تم نشر تقييمك بنجاح!"
              : "Your review has been submitted!",
        });
      } else {
        setStatus({
          type: "error",
          text:
            res.error ??
            (locale === "ar"
              ? "تعذر إرسال التقييم."
              : "Could not submit review."),
        });
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-white p-6 space-y-4"
    >
      <h3 className="text-base font-black text-charcoal">
        {locale === "ar" ? "أضف تقييمك" : "Write a Review"}
      </h3>

      <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            className="p-0.5 cursor-pointer"
            aria-label={`Rate ${star} stars`}
          >
            <Star
              className={`h-6 w-6 transition-colors ${
                star <= rating
                  ? "fill-lime text-charcoal"
                  : "text-border hover:text-muted"
              }`}
            />
          </button>
        ))}
      </div>

      <Input
        label={locale === "ar" ? "عنوان التقييم (اختياري)" : "Title (Optional)"}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-charcoal">
          {locale === "ar" ? "تعليقك" : "Your Review"}
        </label>
        <textarea
          required
          minLength={5}
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full rounded-xl border border-border bg-white p-3.5 text-sm text-charcoal focus:border-charcoal focus:outline-none"
        />
      </div>

      {status && (
        <p
          className={`text-xs font-semibold ${
            status.type === "success" ? "text-emerald-700" : "text-red-600"
          }`}
        >
          {status.text}
        </p>
      )}

      <Button type="submit" variant="primary" size="md" isLoading={isPending}>
        {locale === "ar" ? "إرسال التقييم" : "Submit Review"}
      </Button>
    </form>
  );
}