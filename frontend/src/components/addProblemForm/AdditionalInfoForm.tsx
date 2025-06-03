import React from "react";
import { type UseFormRegister } from "react-hook-form";
import { type ProblemFormValues } from "../../validations/problemValidations";
import FormSection from "./FormSection";

interface AdditionalInfoFormProps {
  register: UseFormRegister<ProblemFormValues>;
  expandedSections: Record<string, boolean>;
  toggleSection: (section: string) => void;
}

const AdditionalInfoForm: React.FC<AdditionalInfoFormProps> = ({
  register,
  expandedSections,
  toggleSection,
}) => (
  <FormSection
    title="Additional Information"
    expanded={expandedSections.additionalInfo}
    toggle={() => toggleSection("additionalInfo")}
  >
    <div className="space-y-6">
      {/* Hints */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Hints (Optional)
        </label>
        <textarea
          className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white min-h-[120px]"
          {...register("hints")}
          placeholder="Enter hints for solving the problem"
        />
      </div>

      {/* Editorial */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Editorial (Optional)
        </label>
        <textarea
          className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white min-h-[160px]"
          {...register("editorial")}
          placeholder="Enter detailed solution explanation"
        />
      </div>
    </div>
  </FormSection>
);

export default AdditionalInfoForm;
