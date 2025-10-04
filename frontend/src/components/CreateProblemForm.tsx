import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Code2, FileText, Lightbulb, BookOpen, CheckCircle2, Download } from "lucide-react";
import Editor from "@monaco-editor/react";
import { useState } from "react";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { CODE_SNIPPETS, LANGUAGES } from "../util/codeSnippets";
import { CreateProblemSchema, type CreateProblemData } from "../validations/problem.validation";
import { sampledpData, sampleStringProblem } from "../util/sampleProblems";

const CreateProblemForm = () => {
  const [sampleType, setSampleType] = useState("DP");
  const navigation = useNavigate();
  const {
    register,
    control,
    handleSubmit,
    reset,
    trigger, // Add trigger for validation
    formState: { errors },
  } = useForm<CreateProblemData>({
    resolver: zodResolver(CreateProblemSchema),
    defaultValues: {
      testCases: [{ input: "", output: "" }],
      tags: [""],
      constraints: [""],
      examples: [
        { input: "", output: "", explanation: "" },
        { input: "", output: "", explanation: "" },
        { input: "", output: "", explanation: "" },
      ],
      codeSnippets: {
        JAVASCRIPT: "function solution() {\n  // Write your code here\n}",
        PYTHON: "def solution():\n    # Write your code here\n    pass",
        JAVA: "public class Solution {\n    public static void main(String[] args) {\n        // Write your code here\n    }\n}",
      },
      referenceSolutions: {
        JAVASCRIPT: "// Add your reference solution here",
        PYTHON: "# Add your reference solution here",
        JAVA: "// Add your reference solution here",
      },
    },
  });

  const {
    fields: testCaseFields,
    append: appendTestCase,
    remove: removeTestCase,
    replace: replaceTestCases,
  } = useFieldArray<CreateProblemData, "testCases">({
    control,
    name: "testCases",
  });

  const {
    fields: tagFields,
    append: appendTag,
    remove: removeTag,
    replace: replaceTags,
  } = useFieldArray<any>({
    control,
    name: "tags" as any,
  });

  const {
    fields: constraintFields,
    append: appendConstraint,
    remove: removeConstraint,
    replace: replaceConstraints, // Add replace function
  } = useFieldArray<any>({
    control,
    name: "constraints" as any,
  });

  const {
    fields: exampleFields,
    replace: replaceExamples, // Add for examples
  } = useFieldArray<CreateProblemData, "examples">({
    control,
    name: "examples",
  });

  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (values: CreateProblemData) => {
    try {
      setIsLoading(true);

      // Create codeSnippets from hardcoded constants
      const codeSnippets = LANGUAGES.reduce((acc, lang) => {
        acc[lang] = CODE_SNIPPETS[lang];
        return acc;
      }, {} as Record<string, string>);

      // Shape reference solutions
      const referenceSolutions = LANGUAGES.reduce((acc, lang) => {
        const solution = values.referenceSolutions?.[lang];
        if (solution) acc[lang] = solution;
        return acc;
      }, {} as Record<string, string>);

      console.log(values.examples);

      // Fixed: Properly filter examples
      const examples = (values.examples || []).filter(
        (ex: any) => ex.input && ex.output && ex.input.trim() !== "" && ex.output.trim() !== ""
      );

      const finalPayload = {
        ...values,
        examples: examples.length > 0 ? examples : [values.examples[0]], // Fallback to first example
        codeSnippets,
        referenceSolutions,
      };

      const res = await axiosInstance.post("/problems/create-problem", finalPayload);
      toast.success(res.data.message || "Problem created successfully");
      console.log(finalPayload);
      navigation("/");
    } catch (error: any) {
      console.error("Error creating problem:", error);
      toast.error(error.response?.data?.message || "Error creating problem");
    } finally {
      setIsLoading(false);
    }
  };

  // Fixed: Function to load sample data
  const loadSampleData = async () => {
    const sampleData = sampleType === "DP" ? sampledpData : sampleStringProblem;

    try {
      // Ensure we have codeSnippets for all languages
      const codeSnippets = LANGUAGES.reduce((acc: Record<string, string>, lang) => {
        const key = lang as keyof typeof CODE_SNIPPETS;
        acc[lang] = CODE_SNIPPETS[key] ?? "";
        return acc;
      }, {} as Record<string, string>);

      // Ensure referenceSolutions has keys for all languages (use sample if present, otherwise empty string)
      const referenceSolutions = LANGUAGES.reduce((acc: Record<string, string>, lang) => {
        const key = lang as string;
        acc[lang] = (sampleData as any).referenceSolutions?.[key] ?? "";
        return acc;
      }, {} as Record<string, string>);

      // Build a full payload to reset the form with
      const fullPayload = {
        title: sampleData.title ?? "",
        description: sampleData.description ?? "",
        difficulty: sampleData.difficulty ?? "EASY",
        tags: sampleData.tags ?? [""],
        testCases: sampleData.testCases ?? [{ input: "", output: "" }],
        examples: sampleData.examples ?? [{ input: "", output: "", explanation: "" }],
        constraints: sampleData.constraints ?? [""],
        hints: sampleData.hints ?? "",
        editorial: sampleData.editorial ?? "",
        codeSnippets,
        referenceSolutions,
      };

      // Replace all field arrays (use replace to set arrays in react-hook-form)
      replaceTags(fullPayload.tags);
      replaceTestCases(fullPayload.testCases);
      replaceConstraints(fullPayload.constraints);
      replaceExamples(fullPayload.examples);

      // Reset the form with the full payload
      reset(fullPayload as CreateProblemData);

      // Trigger validation to clear any previous errors
      await trigger();

      toast.success("Sample data loaded successfully!");
    } catch (error) {
      console.error("Error loading sample data:", error);
      toast.error("Failed to load sample data");
    }
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl">
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body p-6 md:p-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 md:mb-8 pb-4 border-b">
            <h2 className="card-title text-2xl md:text-3xl flex items-center gap-3">
              <FileText className="w-6 h-6 md:w-8 md:h-8 text-primary" />
              Create Problem
            </h2>

            <div className="flex flex-col md:flex-row gap-3 mt-4 md:mt-0">
              <div className="join">
                <button
                  type="button"
                  className={`btn join-item ${sampleType === "DP" ? "btn-active" : ""}`}
                  onClick={() => setSampleType("DP")}
                >
                  DP Problem
                </button>
                <button
                  type="button"
                  className={`btn join-item ${sampleType === "string" ? "btn-active" : ""}`}
                  onClick={() => setSampleType("string")}
                >
                  String Problem
                </button>
              </div>
              <button type="button" className="btn btn-secondary gap-2" onClick={loadSampleData}>
                <Download className="w-4 h-4" />
                Load Sample
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="form-control md:col-span-2">
                <label className="label">
                  <span className="label-text text-base md:text-lg font-semibold">Title</span>
                </label>
                <input
                  type="text"
                  className="input input-bordered w-full text-base md:text-lg"
                  {...register("title")}
                  placeholder="Enter problem title"
                />
                {errors.title && (
                  <label className="label">
                    <span className="label-text-alt text-error">{errors.title.message}</span>
                  </label>
                )}
              </div>

              <div className="form-control md:col-span-2">
                <label className="label">
                  <span className="label-text text-base md:text-lg font-semibold">Description</span>
                </label>
                <textarea
                  className="textarea textarea-bordered min-h-32 w-full text-base md:text-lg p-4 resize-y"
                  {...register("description")}
                  placeholder="Enter problem description"
                />
                {errors.description && (
                  <label className="label">
                    <span className="label-text-alt text-error">{errors.description.message}</span>
                  </label>
                )}
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text text-base md:text-lg font-semibold">Difficulty</span>
                </label>
                <select className="select select-bordered w-full text-base md:text-lg" {...register("difficulty")}>
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </select>
                {errors.difficulty && (
                  <label className="label">
                    <span className="label-text-alt text-error">{errors.difficulty.message}</span>
                  </label>
                )}
              </div>
            </div>

            {/* Tags */}
            <div className="card bg-base-200 p-4 md:p-6 shadow-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg md:text-xl font-semibold flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Tags
                </h3>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => appendTag("")}>
                  <Plus className="w-4 h-4 mr-1" /> Add Tag
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {tagFields.map((field, index) => (
                  <div key={field.id} className="flex gap-2 items-center">
                    <input
                      type="text"
                      className="input input-bordered flex-1"
                      {...register(`tags.${index}`)}
                      placeholder="Enter tag"
                    />
                    <button
                      type="button"
                      className="btn btn-ghost btn-square btn-sm"
                      onClick={() => removeTag(index)}
                      disabled={tagFields.length === 1}
                    >
                      <Trash2 className="w-4 h-4 text-error" />
                    </button>
                  </div>
                ))}
              </div>
              {errors.tags && (
                <div className="mt-2">
                  <span className="text-error text-sm">{errors.tags.message}</span>
                </div>
              )}
            </div>

            {/* Test Cases */}
            <div className="card bg-base-200 p-4 md:p-6 shadow-md">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg md:text-xl font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  Test Cases
                </h3>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => appendTestCase({ input: "", output: "" })}
                >
                  <Plus className="w-4 h-4 mr-1" /> Add Test Case
                </button>
              </div>
              <div className="space-y-6">
                {testCaseFields.map((field, index) => (
                  <div key={field.id} className="card bg-base-100 shadow-md">
                    <div className="card-body p-4 md:p-6">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="text-base md:text-lg font-semibold">Test Case #{index + 1}</h4>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm text-error"
                          onClick={() => removeTestCase(index)}
                          disabled={testCaseFields.length === 1}
                        >
                          <Trash2 className="w-4 h-4 mr-1" /> Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                        <div className="form-control">
                          <label className="label">
                            <span className="label-text font-medium">Input</span>
                          </label>
                          <textarea
                            className="textarea textarea-bordered min-h-24 w-full p-3 resize-y"
                            {...register(`testCases.${index}.input`)}
                            placeholder="Enter test case input"
                          />
                          {errors.testCases?.[index]?.input && (
                            <label className="label">
                              <span className="label-text-alt text-error">
                                {String(errors.testCases[index].input?.message ?? "")}
                              </span>
                            </label>
                          )}
                        </div>
                        <div className="form-control">
                          <label className="label">
                            <span className="label-text font-medium">Expected Output</span>
                          </label>
                          <textarea
                            className="textarea textarea-bordered min-h-24 w-full p-3 resize-y"
                            {...register(`testCases.${index}.output`)}
                            placeholder="Enter expected output"
                          />
                          {errors.testCases?.[index]?.output && (
                            <label className="label">
                              <span className="label-text-alt text-error">
                                {String(errors.testCases[index].output?.message ?? "")}
                              </span>
                            </label>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {errors.testCases && !Array.isArray(errors.testCases) && (
                <div className="mt-2">
                  <span className="text-error text-sm">{errors.testCases.message}</span>
                </div>
              )}
            </div>

            {/* Code Editor Sections */}
            <div className="space-y-8">
              {LANGUAGES.map((language) => (
                <div key={language} className="card bg-base-200 p-4 md:p-6 shadow-md">
                  <h3 className="text-lg md:text-xl font-semibold mb-6 flex items-center gap-2">
                    <Code2 className="w-5 h-5" />
                    {language}
                  </h3>

                  <div className="space-y-6">
                    {/* Starter Code Template (hardcoded & read-only) */}
                    <div className="card bg-base-100 shadow-md">
                      <div className="card-body p-4 md:p-6">
                        <h4 className="font-semibold text-base md:text-lg mb-4">Starter Code Template</h4>
                        <div className="border rounded-md overflow-hidden">
                          <Editor
                            height="300px"
                            language={language.toLowerCase()}
                            theme="vs-dark"
                            value={CODE_SNIPPETS[language]}
                            options={{
                              readOnly: true,
                              minimap: { enabled: false },
                              fontSize: 14,
                              lineNumbers: "on",
                              roundedSelection: false,
                              scrollBeyondLastLine: false,
                              automaticLayout: true,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Reference Solution (editable) */}
                    <div className="card bg-base-100 shadow-md">
                      <div className="card-body p-4 md:p-6">
                        <h4 className="font-semibold text-base md:text-lg mb-4 flex items-center gap-2">
                          <CheckCircle2 className="w-5 h-5 text-success" />
                          Reference Solution
                        </h4>
                        <div className="border rounded-md overflow-hidden">
                          <Controller
                            name={`referenceSolutions.${language}`}
                            control={control}
                            render={({ field }) => (
                              <Editor
                                height="300px"
                                language={language.toLowerCase()}
                                theme="vs-dark"
                                value={field.value ?? ""}
                                onChange={(v) => field.onChange(v ?? "")}
                                options={{
                                  minimap: { enabled: false },
                                  fontSize: 14,
                                  lineNumbers: "on",
                                  roundedSelection: false,
                                  scrollBeyondLastLine: false,
                                  automaticLayout: true,
                                }}
                              />
                            )}
                          />
                        </div>
                        {errors.referenceSolutions?.[language] && (
                          <p className="text-error text-sm mt-2">{errors.referenceSolutions[language].message}</p>
                        )}
                      </div>
                    </div>

                    {/* Examples */}
                    <div className="card bg-base-100 shadow-md">
                      <div className="card-body p-4 md:p-6">
                        <h4 className="font-semibold text-base md:text-lg mb-4">Examples</h4>
                        <div className="space-y-6">
                          {exampleFields.map((field, index) => (
                            <div key={field.id} className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                              <div className="form-control">
                                <label className="label">
                                  <span className="label-text font-medium">Input {index + 1}</span>
                                </label>
                                <textarea
                                  className="textarea textarea-bordered min-h-20 w-full p-3 resize-y"
                                  {...register(`examples.${index}.input`)}
                                  placeholder="Example input"
                                />
                                {errors.examples?.[index]?.input && (
                                  <label className="label">
                                    <span className="label-text-alt text-error">
                                      {String(errors.examples[index].input?.message ?? "")}
                                    </span>
                                  </label>
                                )}
                              </div>

                              <div className="form-control">
                                <label className="label">
                                  <span className="label-text font-medium">Output {index + 1}</span>
                                </label>
                                <textarea
                                  className="textarea textarea-bordered min-h-20 w-full p-3 resize-y"
                                  {...register(`examples.${index}.output`)}
                                  placeholder="Example output"
                                />
                                {errors.examples?.[index]?.output && (
                                  <label className="label">
                                    <span className="label-text-alt text-error">
                                      {String(errors.examples[index].output?.message ?? "")}
                                    </span>
                                  </label>
                                )}
                              </div>

                              <div className="form-control md:col-span-2">
                                <label className="label">
                                  <span className="label-text font-medium">Explanation {index + 1}</span>
                                </label>
                                <textarea
                                  className="textarea textarea-bordered min-h-24 w-full p-3 resize-y"
                                  {...register(`examples.${index}.explanation`)}
                                  placeholder="Explain the example"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Additional Information */}
            <div className="card bg-base-200 p-4 md:p-6 shadow-md">
              <h3 className="text-lg md:text-xl font-semibold mb-6 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-warning" />
                Additional Information
              </h3>
              <div className="space-y-6">
                <div className="card bg-base-200 p-4 md:p-6 shadow-md">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg md:text-xl font-semibold flex items-center gap-2">
                      <BookOpen className="w-5 h-5" />
                      Constraints
                    </h3>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => appendConstraint("")}>
                      <Plus className="w-4 h-4 mr-1" /> Add Constraint
                    </button>
                  </div>

                  <div className="space-y-3">
                    {constraintFields.map((field, index) => (
                      <div key={field.id} className="flex gap-2 items-center">
                        <input
                          type="text"
                          className="input input-bordered flex-1"
                          {...register(`constraints.${index}` as const)}
                          placeholder={`Constraint ${index + 1}`}
                        />
                        <button
                          type="button"
                          className="btn btn-ghost btn-square btn-sm"
                          onClick={() => removeConstraint(index)}
                          disabled={constraintFields.length === 1}
                        >
                          <Trash2 className="w-4 h-4 text-error" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {errors.constraints && (
                    <div className="mt-2">
                      <span className="text-error text-sm">{errors.constraints.message}</span>
                    </div>
                  )}
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-medium">Hints (Optional)</span>
                  </label>
                  <textarea
                    className="textarea textarea-bordered min-h-24 w-full p-3 resize-y"
                    {...register("hints")}
                    placeholder="Enter hints for solving the problem"
                  />
                </div>
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-medium">Editorial (Optional)</span>
                  </label>
                  <textarea
                    className="textarea textarea-bordered min-h-32 w-full p-3 resize-y"
                    {...register("editorial")}
                    placeholder="Enter problem editorial/solution explanation"
                  />
                </div>
              </div>
            </div>

            <div className="card-actions justify-end pt-4 border-t">
              <button type="submit" className="btn btn-primary btn-lg gap-2" disabled={isLoading}>
                {isLoading ? (
                  <span className="loading loading-spinner text-white"></span>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    Create Problem
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateProblemForm;
