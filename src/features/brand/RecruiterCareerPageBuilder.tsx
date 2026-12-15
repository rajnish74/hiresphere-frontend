import React, { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Globe, Sparkles, Save, Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import {
  brandService,
  type AccentColor,
  type CompanyReview,
} from "@/services/brandService";
import { CareerPageFormPanel } from "./CareerPageFormPanel";
import { CareerPagePreviewCard } from "./CareerPagePreviewCard";
import { RecruiterReviewsPanel } from "./RecruiterReviewsPanel";

export const RecruiterCareerPageBuilder: React.FC = () => {
  const queryClient = useQueryClient();

  const {
    data: page,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["recruiter", "career-page"],
    queryFn: brandService.getRecruiterCareerPage,
    retry: false,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["recruiter", "reviews"],
    queryFn: brandService.listRecruiterReviews,
    retry: false,
  });

  const [slug, setSlug] = useState("");
  const [tagline, setTagline] = useState("");
  const [accentColor, setAccentColor] = useState<AccentColor>("indigo");
  const [cultureSummary, setCultureSummary] = useState("");
  const [perks, setPerks] = useState<string[]>([]);
  const [techStack, setTechStack] = useState<string[]>([]);
  const [hiringSteps, setHiringSteps] = useState<string[]>([]);
  const [published, setPublished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draftingAi, setDraftingAi] = useState(false);

  useEffect(() => {
    if (!page) return;
    setSlug(page.slug ?? "");
    setTagline(page.tagline ?? "");
    setAccentColor(page.accentColor ?? "indigo");
    setCultureSummary(page.cultureSummary ?? "");
    setPerks(Array.isArray(page.perks) ? page.perks : []);
    setTechStack(Array.isArray(page.techStack) ? page.techStack : []);
    setHiringSteps(Array.isArray(page.hiringSteps) ? page.hiringSteps : []);
    setPublished(Boolean(page.published));
  }, [page?.id, page?.updatedAt]);

  const handleSave = async () => {
    try {
      setSaving(true);
      const saved = await brandService.saveRecruiterCareerPage({
        slug,
        tagline,
        accentColor,
        cultureSummary,
        perks,
        techStack,
        hiringSteps,
        published,
      });
      queryClient.setQueryData(["recruiter", "career-page"], saved);
      toast.success(
        saved.published ? "Career page published!" : "Career page draft saved!",
      );
    } catch {
      toast.error("Could not save career page. Check slug format/uniqueness.");
    } finally {
      setSaving(false);
    }
  };

  const handleAiDraft = async () => {
    try {
      setDraftingAi(true);
      const draft = await brandService.generateAiDraft();
      setTagline(draft.tagline ?? "");
      setCultureSummary(draft.cultureSummary ?? "");
      setPerks(Array.isArray(draft.perks) ? draft.perks : []);
      setTechStack(Array.isArray(draft.techStack) ? draft.techStack : []);
      setHiringSteps(Array.isArray(draft.hiringSteps) ? draft.hiringSteps : []);
      toast.success("AI draft applied! Review & click Save to publish.");
    } catch {
      toast.error("AI draft unavailable right now. You can edit manually.");
    } finally {
      setDraftingAi(false);
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        Loading Career Page Builder...
      </div>
    );
  }

  if (isError || !page) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-8 text-center text-sm text-rose-700">
        Could not load your company career page. Make sure your Company Profile
        is created first.
      </div>
    );
  }

  const publicUrl = `${window.location.origin}/careers/${slug}`;
  const safeReviews = Array.isArray(reviews) ? reviews : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-slate-900">
            <Globe className="h-6 w-6 text-indigo-600" />
            Career Page Builder & Reviews
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Customize your public branded careers microsite — no code needed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={draftingAi}
            onClick={() => void handleAiDraft()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {draftingAi ? "Drafting..." : "Draft with AI"}
          </button>

          {page.published && (
            <>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(publicUrl);
                  toast.success("Public Career URL copied!");
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Copy className="h-3.5 w-3.5" /> Copy URL
              </button>
              <a
                href={`/careers/${page.slug}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Open Live
              </a>
            </>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <CareerPageFormPanel
            slug={slug}
            tagline={tagline}
            accentColor={accentColor}
            cultureSummary={cultureSummary}
            perks={perks}
            techStack={techStack}
            hiringSteps={hiringSteps}
            published={published}
            onSlugChange={setSlug}
            onTaglineChange={setTagline}
            onAccentChange={setAccentColor}
            onCultureChange={setCultureSummary}
            onPerksChange={setPerks}
            onTechStackChange={setTechStack}
            onHiringStepsChange={setHiringSteps}
            onPublishedChange={setPublished}
          />
        </div>

        <div className="lg:col-span-5">
          <div className="sticky top-6">
            <CareerPagePreviewCard
              companyName={page.companyName}
              industry={page.industry}
              location={page.location}
              verified={page.verified}
              slug={slug}
              tagline={tagline}
              accentColor={accentColor}
              cultureSummary={cultureSummary}
              perks={perks}
              techStack={techStack}
              hiringSteps={hiringSteps}
              published={published}
            />
          </div>
        </div>
      </div>

      <RecruiterReviewsPanel
        reviews={safeReviews}
        busy={saving}
        onReply={async (reviewId, reply) => {
          const updated = await brandService.replyToReview(reviewId, reply);
          queryClient.setQueryData<CompanyReview[]>(
            ["recruiter", "reviews"],
            (prev = []) => prev.map((r) => (r.id === updated.id ? updated : r)),
          );
          toast.success("Official company reply posted!");
        }}
      />
    </div>
  );
};
