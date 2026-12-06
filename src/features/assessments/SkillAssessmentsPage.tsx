import React, { useEffect, useState } from "react";
import { Award, Play, Loader2, History } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { assessmentService } from "@/services/assessmentService";
import { getErrorMessage } from "@/lib/errors";
import { VerifiedBadgesStrip } from "./components/VerifiedBadgesStrip";
import { AssessmentQuizRunner } from "./components/AssessmentQuizRunner";
import { AssessmentResultCard } from "./components/AssessmentResultCard";
import type { AssessmentDTO } from "@/types/assessment";

const TOPICS = [
  "Java & Spring Boot",
  "React & TypeScript",
  "SQL & Databases",
  "DSA & Problem Solving",
  "System Design",
  "Quantitative Aptitude & Logic",
];

const DIFFICULTIES: Array<"EASY" | "MEDIUM" | "HARD"> = [
  "EASY",
  "MEDIUM",
  "HARD",
];

export const SkillAssessmentsPage: React.FC = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState<AssessmentDTO[]>([]);
  const [active, setActive] = useState<AssessmentDTO | null>(null);
  const [difficulty, setDifficulty] = useState<"EASY" | "MEDIUM" | "HARD">(
    "MEDIUM",
  );
  const [startingTopic, setStartingTopic] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadHistory = async () => {
    const list = await assessmentService.listMine().catch(() => []);
    setHistory(list);
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleStart = async (topic: string) => {
    setStartingTopic(topic);
    try {
      const created = await assessmentService.start(topic, difficulty);
      setActive(created);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not start assessment."));
    } finally {
      setStartingTopic(null);
    }
  };

  const handleSubmit = async (answers: Record<number, string>) => {
    if (!active) return;
    setIsSubmitting(true);
    try {
      const graded = await assessmentService.submit(active.id, answers);
      setActive(graded);
      loadHistory();
      if (graded.passed) {
        toast.success(
          `Passed with ${graded.scorePct}%! Verified badge earned.`,
        );
      } else {
        toast.info(`Scored ${graded.scorePct}%. Need 70% to earn badge.`);
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not grade assessment."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-14">
      {!active ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-primary-600" />
                Skill & Aptitude Assessments
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Take a 5-minute timed test. Score 70%+ to earn a Verified Skill
                Badge visible to recruiters.
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-white border border-slate-200 p-1">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    difficulty === d
                      ? "bg-slate-900 text-white shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {user?.id && <VerifiedBadgesStrip candidateUserId={user.id} />}

          {/* Topic Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TOPICS.map((topic) => (
              <div
                key={topic}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 flex flex-col justify-between gap-4 shadow-2xs"
              >
                <div>
                  <span className="rounded-md bg-primary-50 px-2 py-0.5 text-[10px] font-bold text-primary-700">
                    5 Qs · 5 Min · {difficulty}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 mt-2">
                    {topic}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Server-graded MCQ assessment with instant explanations.
                  </p>
                </div>

                <Button
                  size="sm"
                  onClick={() => handleStart(topic)}
                  disabled={startingTopic !== null}
                  className="w-full h-9 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  {startingTopic === topic ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      Generating Quiz...
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 mr-1.5" />
                      Start Assessment
                    </>
                  )}
                </Button>
              </div>
            ))}
          </div>

          {/* Past Attempts */}
          {history.length > 0 && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-3">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <History className="w-4 h-4 text-primary-600" />
                Recent Attempts
              </h3>
              <div className="divide-y divide-slate-100">
                {history.slice(0, 6).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActive(item)}
                    className="w-full py-2.5 flex items-center justify-between text-xs hover:bg-slate-50 px-2 rounded-lg cursor-pointer"
                  >
                    <span className="font-semibold text-slate-800">
                      {item.skillTopic} · {item.difficulty}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        item.passed
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {item.scorePct !== null
                        ? `${item.scorePct}%`
                        : "In Progress"}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      ) : active.status === "COMPLETED" ? (
        <AssessmentResultCard
          assessment={active}
          onBackToTopics={() => setActive(null)}
        />
      ) : (
        <AssessmentQuizRunner
          assessment={active}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
};
