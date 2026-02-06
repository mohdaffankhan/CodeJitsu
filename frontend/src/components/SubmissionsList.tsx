import { CheckCircle2, XCircle, Clock, MemoryStick as Memory, Calendar } from "lucide-react";

/**
 * Safely parse any JSON, returning a fallback if parsing fails.
 */
const safeParse = (data: any, fallback: any[] = []) => {
  if (!data) return fallback;
  try {
    return typeof data === "string" ? JSON.parse(data) : data;
  } catch {
    return fallback;
  }
};

/**
 * Compute average runtime and memory from Judge0-style results.
 */
const computeAverages = (submission: any) => {
  // If saved submission uses `results` (array), use that directly
  const resultsArray = Array.isArray(submission.results) ? submission.results : safeParse(submission.result);

  if (Array.isArray(resultsArray) && resultsArray.length > 0) {
    const times = resultsArray.map((r) => parseFloat(r.time ?? "0")).filter(Boolean);
    const memories = resultsArray.map((r) => r.memory ?? 0);

    const avgTime = times.length > 0 ? times.reduce((a, b) => a + b, 0) / times.length : 0;
    const avgMemory = memories.length > 0 ? memories.reduce((a, b) => a + b, 0) / memories.length : 0;

    return { avgTime, avgMemory };
  }

  // Fallback: support legacy schema where `time` and `memory` were JSON strings
  const timeArr = safeParse(submission.time).map((t: any) => parseFloat((t as string).split?.(" ")[0] ?? t));
  const memArr = safeParse(submission.memory).map((m: any) => parseFloat((m as string).split?.(" ")[0] ?? m));

  const avgTime = timeArr.length ? timeArr.reduce((a: number, b: number) => a + b, 0) / timeArr.length : 0;
  const avgMemory = memArr.length ? memArr.reduce((a: number, b: number) => a + b, 0) / memArr.length : 0;

  return { avgTime, avgMemory };
};

import { useState } from "react";
import SubmissionResults from "./Submission";

type SubmissionsListProps = {
  submissions: any[];
  isLoading?: boolean;
  expectedTestCases?: { input: string; output: string }[];
};

const SubmissionsList: React.FC<SubmissionsListProps> = ({ submissions, isLoading, expectedTestCases = [] }) => {
  // Loading state
  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  // Empty state
  if (!submissions?.length) {
    return <div className="text-center p-8 text-base-content/70">No submissions yet</div>;
  }

  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-4">
      {submissions.map((submission: any) => {
        const { avgTime, avgMemory } = computeAverages(submission);

        // Determine status (some backends may store string or nested object)
        const statusText =
          typeof submission.status === "string" ? submission.status : submission.status?.description ?? "Unknown";

        const isAccepted = statusText.toLowerCase() === "accepted" || statusText.toLowerCase() === "success";

        return (
          <div key={submission.id} className="card bg-base-200 shadow-lg hover:shadow-xl transition-shadow rounded-lg">
            <div className="card-body p-4">
              <div className="flex items-center justify-between">
                {/* Left Section: Status + Language */}
                <div className="flex items-center gap-4">
                  {isAccepted ? (
                    <div className="flex items-center gap-2 text-success">
                      <CheckCircle2 className="w-6 h-6" />
                      <span className="font-semibold">Accepted</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-error">
                      <XCircle className="w-6 h-6" />
                      <span className="font-semibold">{statusText}</span>
                    </div>
                  )}
                  <div className="badge badge-neutral">{submission.language || "Unknown"}</div>
                </div>

                {/* Right Section: Runtime, Memory, Date */}
                <div className="flex items-center gap-4 text-base-content/70">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{avgTime.toFixed(3)} s</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Memory className="w-4 h-4" />
                    <span>{avgMemory.toFixed(0)} KB</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(submission.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <button
                  className="btn btn-sm mb-3"
                  onClick={() => setOpenMap((m) => ({ ...m, [submission.id]: !m[submission.id] }))}
                >
                  {openMap[submission.id] ? "Hide details" : "Show details"}
                </button>

                {openMap[submission.id] &&
                  (() => {
                    const results = Array.isArray(submission.results)
                      ? submission.results
                      : safeParse(submission.result);
                    if (!Array.isArray(results) || results.length === 0)
                      return <div className="text-center text-base-content/70">No detailed results</div>;
                    // Use SubmissionResults component to render details (it expects Judge0Result[] and expectedTestCases)
                    return (
                      <SubmissionResults
                        submission={results}
                        expectedTestCases={expectedTestCases.length ? expectedTestCases : []}
                      />
                    );
                  })()}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SubmissionsList;
