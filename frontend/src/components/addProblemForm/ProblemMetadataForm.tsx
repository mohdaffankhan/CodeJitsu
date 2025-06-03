import React from "react";
import type { UseFormRegister, FieldErrors } from "react-hook-form";
import type { ProblemFormValues } from "../../validations/problemValidations";
import { Plus, Trash2 } from "lucide-react";
import FormSection from "./FormSection";

interface ProblemMetadataFormProps {
  register: UseFormRegister<ProblemFormValues>;
  errors: FieldErrors<ProblemFormValues>;
  constraintFields: { id: string }[];
  appendConstraint: (value: any) => void;
  removeConstraint: (index: number) => void;
  tagFields: { id: string }[];
  appendTag: (value: any) => void;
  removeTag: (index: number) => void;
  expandedSections: Record<string, boolean>;
  toggleSection: (section: string) => void;
}

const ProblemMetadataForm: React.FC<ProblemMetadataFormProps> = ({
  register,
  errors,
  constraintFields,
  appendConstraint,
  removeConstraint,
  tagFields,
  appendTag,
  removeTag,
  expandedSections,
  toggleSection,
}) => (
  <>
    {/* Basic Information Section */}
    <FormSection
      title="Basic Information"
      expanded={expandedSections.basicInfo}
      toggle={() => toggleSection("basicInfo")}
    >
      <div className="grid grid-cols-1 gap-6">
        {/* Problem Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Problem Title*
          </label>
          <input
            type="text"
            className={`w-full px-4 py-2 rounded-lg border ${
              errors.title ? "border-red-500" : "border-gray-300 dark:border-gray-600"
            } focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white`}
            {...register("title")}
            placeholder="Enter problem title"
          />
          {errors.title && (
            <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Description*
          </label>
          <textarea
            className={`w-full px-4 py-2 rounded-lg border ${
              errors.description ? "border-red-500" : "border-gray-300 dark:border-gray-600"
            } focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white min-h-[120px]`}
            {...register("description")}
            placeholder="Enter detailed problem description"
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
          )}
        </div>

        {/* Difficulty & Constraints */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Difficulty Level */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Difficulty Level*
            </label>
            <select
              className={`w-full px-4 py-2 rounded-lg border ${
                errors.difficulty ? "border-red-500" : "border-gray-300 dark:border-gray-600"
              } focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white`}
              {...register("difficulty")}
            >
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
            {errors.difficulty && (
              <p className="mt-1 text-sm text-red-600">{errors.difficulty.message}</p>
            )}
          </div>

          {/* Constraints Array */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Constraints*
            </label>
            <div className="space-y-2">
              {constraintFields.map((field, index) => (
                <div key={field.id} className="flex gap-2 items-center">
                  <input
                    {...register(`constraints.${index}` as const)}
                    className={`flex-1 px-4 py-2 rounded-lg border ${
                      errors.constraints?.[index]
                        ? "border-red-500"
                        : "border-gray-300 dark:border-gray-600"
                    } focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white`}
                    placeholder={`Constraint ${index + 1}`}
                  />
                  <button
                    type="button"
                    onClick={() => removeConstraint(index)}
                    className="p-2 text-red-500 hover:text-red-700"
                    disabled={constraintFields.length <= 1}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => appendConstraint("")}
                className="btn btn-sm btn-outline mt-2"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Constraint
              </button>
            </div>
            {errors.constraints && (
              <p className="mt-1 text-sm text-red-600">{errors.constraints.message}</p>
            )}
          </div>
        </div>
      </div>
    </FormSection>

    {/* Tags Section */}
    <FormSection
      title="Tags*"
      expanded={expandedSections.tags}
      toggle={() => toggleSection("tags")}
      action={
        <button
          type="button"
          className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg"
          onClick={() => appendTag("")}
        >
          <Plus className="w-4 h-4" />
          Add Tag
        </button>
      }
    >
      <div className="space-y-4">
        {tagFields.map((field, index) => (
          <div key={field.id} className="flex items-center gap-3">
            <input
              type="text"
              className={`flex-1 px-4 py-2 rounded-lg border ${
                errors.tags?.[index]
                  ? "border-red-500"
                  : "border-gray-300 dark:border-gray-600"
              } focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white`}
              {...register(`tags.${index}` as const)}
              placeholder="Enter tag (e.g. Dynamic Programming)"
            />
            <button
              type="button"
              className="p-2 text-red-500 hover:text-red-700 disabled:opacity-50"
              onClick={() => removeTag(index)}
              disabled={tagFields.length <= 1}
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        ))}
        {errors.tags && (
          <p className="text-sm text-red-600">{errors.tags.message}</p>
        )}
      </div>
    </FormSection>
  </>
);

export default ProblemMetadataForm;
