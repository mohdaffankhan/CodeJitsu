import React from "react";
import { type FieldErrors, type Control, Controller, type UseFormRegister } from "react-hook-form";
import type { ProblemFormValues } from "../../validations/problemValidations";
import { Plus, Trash2 } from "lucide-react";
import FormSection from "./FormSection";
import { parseJsonValue, stringifyJsonValue } from "../../utils/formUtils";

interface TestCasesFormProps {
  control: Control<ProblemFormValues>;
  register: UseFormRegister<ProblemFormValues>;
  errors: FieldErrors<ProblemFormValues>;
  testCaseFields: { id: string }[];
  appendTestCase: (value: { input: any; output: any }) => void;
  removeTestCase: (index: number) => void;
  expandedSections: Record<string, boolean>;
  toggleSection: (section: string) => void;
}

const TestCasesForm: React.FC<TestCasesFormProps> = ({
  control,
  errors,
  testCaseFields,
  appendTestCase,
  removeTestCase,
  expandedSections,
  toggleSection,
}) => (
  <FormSection
    title="Test Cases*"
    expanded={expandedSections.testCases}
    toggle={() => toggleSection("testCases")}
    action={
      <button
        type="button"
        className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg"
        onClick={() => appendTestCase({ input: "", output: "" })}
      >
        <Plus className="w-4 h-4" />
        Add Test Case
      </button>
    }
  >
    <div className="space-y-6">
      {testCaseFields.map((field, index) => (
        <div key={field.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-medium text-gray-900 dark:text-white">
              Test Case #{index + 1}
            </h3>
            <button
              type="button"
              className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700 disabled:opacity-50"
              onClick={() => removeTestCase(index)}
              disabled={testCaseFields.length <= 1}
            >
              <Trash2 className="w-4 h-4" />
              Remove
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Input*
              </label>
              <Controller
                name={`testCases.${index}.input` as const}
                control={control}
                render={({ field }) => (
                  <textarea
                    value={stringifyJsonValue(field.value)}
                    onChange={(e) => field.onChange(parseJsonValue(e.target.value))}
                    className={`w-full px-4 py-2 rounded-lg border ${
                      errors.testCases?.[index]?.input
                        ? "border-red-500"
                        : "border-gray-300 dark:border-gray-600"
                    } focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-600 dark:text-white min-h-[100px] font-mono`}
                    placeholder="Enter test case input (JSON format)"
                  />
                )}
              />
              {errors.testCases?.[index]?.input && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.testCases[index].input.message}
                </p>
              )}
            </div>

            {/* Expected Output */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Expected Output*
              </label>
              <Controller
                name={`testCases.${index}.output` as const}
                control={control}
                render={({ field }) => (
                  <textarea
                    value={stringifyJsonValue(field.value)}
                    onChange={(e) => field.onChange(parseJsonValue(e.target.value))}
                    className={`w-full px-4 py-2 rounded-lg border ${
                      errors.testCases?.[index]?.output
                        ? "border-red-500"
                        : "border-gray-300 dark:border-gray-600"
                    } focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-600 dark:text-white min-h-[100px] font-mono`}
                    placeholder="Enter expected output (JSON format)"
                  />
                )}
              />
              {errors.testCases?.[index]?.output && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.testCases[index].output.message}
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  </FormSection>
);

export default TestCasesForm;
