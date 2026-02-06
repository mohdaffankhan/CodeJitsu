import { CheckCircle2, XCircle, Clock, MemoryStick as Memory } from "lucide-react";

export type Judge0Result = {
  stdout: string | null;
  time: string | null;
  memory: number | null;
  stderr: string | null;
  status: { id: number; description: string };
};

type TestCase = {
  input: string;
  output: string;
};

type SubmissionResultsProps = {
  submission: Judge0Result[];
  expectedTestCases: TestCase[];
};

const SubmissionResults: React.FC<SubmissionResultsProps> = ({
  submission,
  expectedTestCases,
}) => {
  if (!submission || submission.length === 0) return <p>No results found.</p>;

  // Compute average runtime and memory
  const validTimes = submission.map((s) => parseFloat(s.time ?? "0")).filter(Boolean);
  const validMemories = submission.map((s) => s.memory ?? 0);

  const avgTime = validTimes.length
    ? validTimes.reduce((a, b) => a + b, 0) / validTimes.length
    : 0;

  const avgMemory = validMemories.length
    ? validMemories.reduce((a, b) => a + b, 0) / validMemories.length
    : 0;

  // Combine results with expected test cases
  const combined = expectedTestCases.map((tc, index) => {
    const res = submission[index];
    const stdout = res?.stdout?.trim() ?? "";
    const expected = tc.output.trim();

    const passed = stdout === expected;
    return {
      id: index,
      input: tc.input,
      expected,
      stdout,
      memory: res?.memory ?? 0,
      time: res?.time ?? "0",
      passed,
    };
  });

  const passedCount = combined.filter((c) => c.passed).length;
  const totalCount = combined.length;
  const successRate = (passedCount / totalCount) * 100;

  // Determine overall status
  const overallStatus =
    passedCount === totalCount ? "Accepted" : "Wrong Answer";

  return (
    <div className="space-y-6">
      {/* Overall Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card bg-base-200 shadow-lg">
          <div className="card-body p-4">
            <h3 className="card-title text-sm">Status</h3>
            <div
              className={`text-lg font-bold ${
                overallStatus === "Accepted" ? "text-success" : "text-error"
              }`}
            >
              {overallStatus}
            </div>
          </div>
        </div>

        <div className="card bg-base-200 shadow-lg">
          <div className="card-body p-4">
            <h3 className="card-title text-sm">Success Rate</h3>
            <div className="text-lg font-bold">{successRate.toFixed(1)}%</div>
          </div>
        </div>

        <div className="card bg-base-200 shadow-lg">
          <div className="card-body p-4">
            <h3 className="card-title text-sm flex items-center gap-2">
              <Clock className="w-4 h-4" /> Avg. Runtime
            </h3>
            <div className="text-lg font-bold">{avgTime.toFixed(3)} s</div>
          </div>
        </div>

        <div className="card bg-base-200 shadow-lg">
          <div className="card-body p-4">
            <h3 className="card-title text-sm flex items-center gap-2">
              <Memory className="w-4 h-4" /> Avg. Memory
            </h3>
            <div className="text-lg font-bold">{avgMemory.toFixed(0)} KB</div>
          </div>
        </div>
      </div>

      {/* Test Case Results */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title mb-4">Test Case Results</h2>
          <div className="overflow-x-auto">
            <table className="table table-zebra w-full">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Status</th>
                  <th>Expected Output</th>
                  <th>Your Output</th>
                  <th>Memory</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {combined.map((test) => (
                  <tr key={test.id}>
                    <td>{test.id + 1}</td>
                    <td>
                      {test.passed ? (
                        <div className="flex items-center gap-2 text-success">
                          <CheckCircle2 className="w-5 h-5" /> Passed
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-error">
                          <XCircle className="w-5 h-5" /> Failed
                        </div>
                      )}
                    </td>
                    <td className="font-mono">{test.expected}</td>
                    <td className="font-mono">{test.stdout || "null"}</td>
                    <td>{test.memory}</td>
                    <td>{test.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubmissionResults;
