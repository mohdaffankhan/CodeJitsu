import React from "react";
import { type Control, Controller, type FieldErrors } from "react-hook-form";
import { type ProblemFormValues } from "../../validations/problemValidations";
import Editor from "@monaco-editor/react";
import FormSection from "./FormSection";

interface CodeSnippetsFormProps {
  control: Control<ProblemFormValues>;
  errors: FieldErrors<ProblemFormValues>;
  activeLanguage: "JAVASCRIPT" | "PYTHON" | "JAVA";
  handleLanguageChange: (lang: "JAVASCRIPT" | "PYTHON" | "JAVA") => void;
  codeSnippets: { javascript: string; python: string; java: string };
  referenceSolutions: { javascript: string; python: string; java: string };
  handleCodeSnippetChange: (value: string | undefined) => void;
  handleReferenceSolutionChange: (value: string | undefined) => void;
  expandedSections: Record<string, boolean>;
  toggleSection: (section: string) => void;
}

const CodeSnippetsForm: React.FC<CodeSnippetsFormProps> = ({
  control,
  errors,
  activeLanguage,
  handleLanguageChange,
  codeSnippets,
  referenceSolutions,
  handleCodeSnippetChange,
  handleReferenceSolutionChange,
  expandedSections,
  toggleSection,
}) => (
  <FormSection
    title="Code Templates & Solutions*"
    expanded={expandedSections.codeEditor}
    toggle={() => toggleSection("codeEditor")}
  >
    <div className="mt-6">
      {/* Language Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 mb-6">
        {(["JAVASCRIPT", "PYTHON", "JAVA"] as const).map((lang) => (
          <button
            key={lang}
            type="button"
            className={`px-4 py-2 font-medium text-sm ${
              activeLanguage === lang
                ? "text-blue-600 border-b-2 border-blue-600 dark:text-blue-400 dark:border-blue-400"
                : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
            }`}
            onClick={() => handleLanguageChange(lang)}
          >
            {lang}
          </button>
        ))}
      </div>

      {/* Starter Code Template */}
      <div className="space-y-6">
        <div>
          <h3 className="text-md font-medium text-gray-900 dark:text-white mb-2">
            Starter Code Template*
          </h3>
          <div className="rounded-lg overflow-hidden border border-gray-300 dark:border-gray-600">
            <Controller
              name={`codeSnippets.${activeLanguage.toLowerCase()}` as const}
              control={control}
              render={({ field }) => (
                <Editor
                  height="300px"
                  language={activeLanguage.toLowerCase()}
                  theme="vs-dark"
                  value={codeSnippets[activeLanguage.toLowerCase()]}
                  onChange={handleCodeSnippetChange}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    lineNumbers: "on",
                    automaticLayout: true,
                  }}
                />
              )}
            />
          </div>
          {errors.codeSnippets?.[activeLanguage] && (
            <p className="mt-1 text-sm text-red-600">
              {errors.codeSnippets[activeLanguage].message}
            </p>
          )}
        </div>

        {/* Reference Solution */}
        <div>
          <h3 className="text-md font-medium text-gray-900 dark:text-white mb-2">
            Reference Solution*
          </h3>
          <div className="rounded-lg overflow-hidden border border-gray-300 dark:border-gray-600">
            <Controller
              name={`referenceSolutions.${activeLanguage.toLowerCase()}` as const}
              control={control}
              render={({ field }) => (
                <Editor
                  height="300px"
                  language={activeLanguage.toLowerCase()}
                  theme="vs-dark"
                  value={referenceSolutions[activeLanguage.toLowerCase()]}
                  onChange={handleReferenceSolutionChange}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    lineNumbers: "on",
                    automaticLayout: true,
                  }}
                />
              )}
            />
          </div>
          {errors.referenceSolutions?.[activeLanguage] && (
            <p className="mt-1 text-sm text-red-600">
              {errors.referenceSolutions[activeLanguage].message}
            </p>
          )}
        </div>
      </div>
    </div>
  </FormSection>
);

export default CodeSnippetsForm;
