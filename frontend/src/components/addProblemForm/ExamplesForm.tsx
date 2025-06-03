import React from "react";
import { type FieldErrors, type Control, Controller, type UseFormRegister } from "react-hook-form";
import type { ProblemFormValues } from "../../validations/problemValidations";
import { Plus, Trash2 } from "lucide-react";
import FormSection from "./FormSection";
import { parseJsonValue, stringifyJsonValue } from "../../utils/formUtils";

interface ExamplesFormProps {
  control: Control<ProblemFormValues>;
  register: UseFormRegister<ProblemFormValues>;
  errors: FieldErrors<ProblemFormValues>;
  exampleFields: { id: string }[];
  appendExample: (value: { input: any; output: any; explanation: string }) => void;
  removeExample: (index: number) => void;
  expandedSections: Record<string, boolean>;
  toggleSection: (section: string) => void;
}

const ExamplesForm: React.FC<ExamplesFormProps> = ({
  control,
  register,
  errors,
  exampleFields,
  appendExample,
  removeExample,
  expandedSections,
  toggleSection,
}) => (
  <FormSection
    title="Examples*"
    expanded={expandedSections.examples}
    toggle={() => toggleSection("examples")}
    action={
      <button
        type="button"
        className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg"
        onClick={() => appendExample({ input: "", output: "", explanation: "" })}
      >
        <Plus className="w-4 h-4" />
        Add Example
      </button>
    }
  >
    <div className="space-y-4">
      {exampleFields.map((field, index) => (
        <div key={field.id} className="card bg-base-200 p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Input*
              </label>
              <Controller
                name={`examples.${index}.input` as const}
                control={control}
                render={({ field }) => (
                  <textarea
                    value={stringifyJsonValue(field.value)}
                    onChange={(e) => field.onChange(parseJsonValue(e.target.value))}
                    className={`textarea textarea-bordered w-full font-mono min-h-[100px] ${
                      errors.examples?.[index]?.input ? "border-red-500" : ""
                    }`}
                    placeholder="Enter example input (JSON format)"
                  />
                )}
              />
              {errors.examples?.[index]?.input && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.examples[index].input.message}
                </p>
              )}
            </div>

            {/* Output */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Output*
              </label>
              <Controller
                name={`examples.${index}.output` as const}
                control={control}
                render={({ field }) => (
                  <textarea
                    value={stringifyJsonValue(field.value)}
                    onChange={(e) => field.onChange(parseJsonValue(e.target.value))}
                    className={`textarea textarea-bordered w-full font-mono min-h-[100px] ${
                      errors.examples?.[index]?.output ? "border-red-500" : ""
                    }`}
                    placeholder="Enter example output (JSON format)"
                  />
                )}
              />
              {errors.examples?.[index]?.output && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.examples[index].output.message}
                </p>
              )}
            </div>
          </div>

          {/* Explanation */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Explanation
            </label>
            <textarea
              className="textarea textarea-bordered w-full"
              {...register(`examples.${index}.explanation` as const)}
              placeholder="Explain the example"
            />
          </div>

          <button
            type="button"
            onClick={() => removeExample(index)}
            className="btn btn-error btn-sm mt-2"
            disabled={exampleFields.length <= 1}
          >
            <Trash2 className="w-4 h-4 mr-1" />
            Remove Example
          </button>
        </div>
      ))}
    </div>
  </FormSection>
);

export default ExamplesForm;
