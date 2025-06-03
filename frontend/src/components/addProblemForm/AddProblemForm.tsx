"use client";
import React, { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { axiosInstance } from "@/lib/axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { problemSchema, type ProblemFormValues } from "@/validations/problemValidations";
import { sampledpData, sampleStringProblem } from "@/data/sampleProblems";
import { getDefaultFormValues } from "@/utils/formUtils";
import ErrorBoundary from "../ErrorBoundary";

import ProblemMetadataForm from "./ProblemMetadataForm";
import ExamplesForm from "./ExamplesForm";
import TestCasesForm from "./TestCasesForm";
import CodeSnippetsForm from "./CodeSnippetsForm";
import AdditionalInfoForm from "./AdditionalInfoForm";
import SubmitButton from "./SubmitButton";
import { Download } from "lucide-react";

const AddProblemForm: React.FC = () => {
  const [sampleType, setSampleType] = useState<"DP" | "string">("DP");
  const [activeLanguage, setActiveLanguage] = useState<"JAVASCRIPT" | "PYTHON" | "JAVA">(
    "JAVASCRIPT"
  );
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    basicInfo: true,
    tags: true,
    examples: true,
    testCases: true,
    codeEditor: true,
    additionalInfo: true,
  });

  const [codeSnippets, setCodeSnippets] = useState({ javascript: "", python: "", java: "" });
  const [referenceSolutions, setReferenceSolutions] = useState({ javascript: "", python: "", java: "" });
  const [isLoadingSample, setIsLoadingSample] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ProblemFormValues>({
    resolver: zodResolver(problemSchema),
    defaultValues: getDefaultFormValues(),
  });

  const { fields: testCaseFields, append: appendTestCase, remove: removeTestCase } =
    useFieldArray({
      control,
      name: "testCases",
    });

  const { fields: tagFields, append: appendTag, remove: removeTag } = useFieldArray({
    control,
    name: "tags",
  });

  const { fields: exampleFields, append: appendExample, remove: removeExample } = useFieldArray({
    control,
    name: "examples",
  });

  const { fields: constraintFields, append: appendConstraint, remove: removeConstraint } =
    useFieldArray({
      control,
      name: "constraints",
    });

  const loadSampleData = async () => {
    try {
      setIsLoadingSample(true);
      const sampleData = sampleType === "DP" ? sampledpData : sampleStringProblem;

      // Initialize code snippets and solutions for all languages
      const newCodeSnippets = {
        javascript: sampleData.codeSnippets.JAVASCRIPT || sampleData.codeSnippets.javascript || "",
        python: sampleData.codeSnippets.PYTHON || sampleData.codeSnippets.python || "",
        java: sampleData.codeSnippets.JAVA || sampleData.codeSnippets.java || "",
      };

      const newReferenceSolutions = {
        javascript:
          sampleData.referenceSolutions.JAVASCRIPT ||
          sampleData.referenceSolutions.javascript ||
          "",
        python:
          sampleData.referenceSolutions.PYTHON || sampleData.referenceSolutions.python || "",
        java: sampleData.referenceSolutions.JAVA || sampleData.referenceSolutions.java || "",
      };

      setCodeSnippets(newCodeSnippets);
      setReferenceSolutions(newReferenceSolutions);

      // Reset the form with sample data
      reset({
        ...getDefaultFormValues(),
        ...sampleData,
        codeSnippets: newCodeSnippets,
        referenceSolutions: newReferenceSolutions,
      });

      toast.success(`Loaded ${sampleType} sample problem`);
    } catch (error) {
      console.error("Error loading sample data:", error);
      toast.error("Failed to load sample data");
    } finally {
      setIsLoadingSample(false);
    }
  };

  const handleLanguageChange = (lang: "JAVASCRIPT" | "PYTHON" | "JAVA") => {
    setActiveLanguage(lang);
  };

  const handleCodeSnippetChange = (value: string | undefined) => {
    if (value === undefined) return;
    const updatedSnippets = { ...codeSnippets, [activeLanguage.toLowerCase()]: value };
    setCodeSnippets(updatedSnippets);
    setValue(`codeSnippets.${activeLanguage.toLowerCase()}`, value as any);
  };

  const handleReferenceSolutionChange = (value: string | undefined) => {
    if (value === undefined) return;
    const updatedSolutions = { ...referenceSolutions, [activeLanguage.toLowerCase()]: value };
    setReferenceSolutions(updatedSolutions);
    setValue(`referenceSolutions.${activeLanguage.toLowerCase()}`, value as any);
  };

  const onSubmit = async (data: ProblemFormValues) => {
    try {
      setIsLoading(true);
      console.log("Form data before processing:", data);

      const processedData = {
        ...data,
        examples: data.examples.map((example) => ({
          input:
            typeof example.input === "string" ? example.input : JSON.stringify(example.input),
          output:
            typeof example.output === "string"
              ? example.output
              : JSON.stringify(example.output),
          explanation: example.explanation || "",
        })),
        testCases: data.testCases.map((testCase) => ({
          input:
            typeof testCase.input === "string"
              ? testCase.input
              : JSON.stringify(testCase.input),
          output:
            typeof testCase.output === "string"
              ? testCase.output
              : JSON.stringify(testCase.output),
        })),
        constraints: data.constraints.map((c) => String(c)),
        tags: data.tags.map((t) => String(t)),
        codeSnippets: {
          javascript: data.codeSnippets.javascript || "",
          python: data.codeSnippets.python || "",
          java: data.codeSnippets.java || "",
        },
        referenceSolutions: {
          javascript: data.referenceSolutions.javascript || "",
          python: data.referenceSolutions.python || "",
          java: data.referenceSolutions.java || "",
        },
      };

      console.log("Processed data before submission:", processedData);
      const res = await axiosInstance.post("/problems/create-problem", processedData);
      toast.success(res.data.message);
      navigate("/problems");
    } catch (error: any) {
      console.error("Detailed submission error:", error);
      if (error.response) {
        console.error("Response data:", error.response.data);
        console.error("Response status:", error.response.status);
      }
      toast.error(error.response?.data?.message || "Failed to create problem");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  return (
    <ErrorBoundary>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Create New Problem
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Fill in the details to create a new coding problem
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                <div className="flex border rounded-lg overflow-hidden">
                  <button
                    type="button"
                    className={`px-4 py-2 text-sm font-medium ${
                      sampleType === "DP"
                        ? "bg-blue-600 text-white"
                        : "bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                    }`}
                    onClick={() => setSampleType("DP")}
                  >
                    DP Problem
                  </button>
                  <button
                    type="button"
                    className={`px-4 py-2 text-sm font-medium ${
                      sampleType === "string"
                        ? "bg-blue-600 text-white"
                        : "bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                    }`}
                    onClick={() => setSampleType("string")}
                  >
                    String Problem
                  </button>
                </div>

                <button
                  type="button"
                  className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300"
                  onClick={loadSampleData}
                  disabled={isLoadingSample}
                >
                  {isLoadingSample ? (
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-700"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2-647z"
                      ></path>
                    </svg>
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  Load Sample
                </button>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="divide-y divide-gray-200 dark:divide-gray-700">
            {/* Basic Info + Tags */}
            <ProblemMetadataForm
              register={register}
              errors={errors}
              constraintFields={constraintFields}
              appendConstraint={appendConstraint}
              removeConstraint={removeConstraint}
              tagFields={tagFields}
              appendTag={appendTag}
              removeTag={removeTag}
              expandedSections={expandedSections}
              toggleSection={toggleSection}
            />

            {/* Examples */}
            <ExamplesForm
              control={control}
              register={register}
              errors={errors}
              exampleFields={exampleFields}
              appendExample={appendExample}
              removeExample={removeExample}
              expandedSections={expandedSections}
              toggleSection={toggleSection}
            />

            {/* Test Cases */}
            <TestCasesForm
              control={control}
              register={register}
              errors={errors}
              testCaseFields={testCaseFields}
              appendTestCase={appendTestCase}
              removeTestCase={removeTestCase}
              expandedSections={expandedSections}
              toggleSection={toggleSection}
            />

            {/* Code Templates & Solutions */}
            <CodeSnippetsForm
              control={control}
              errors={errors}
              activeLanguage={activeLanguage}
              handleLanguageChange={handleLanguageChange}
              codeSnippets={codeSnippets}
              referenceSolutions={referenceSolutions}
              handleCodeSnippetChange={handleCodeSnippetChange}
              handleReferenceSolutionChange={handleReferenceSolutionChange}
              expandedSections={expandedSections}
              toggleSection={toggleSection}
            />

            {/* Additional Information */}
            <AdditionalInfoForm
              register={register}
              expandedSections={expandedSections}
              toggleSection={toggleSection}
            />

            {/* Submit Button */}
            <SubmitButton isLoading={isLoading} />
          </form>
        </div>
      </div>
    </ErrorBoundary>
  );
};

export default AddProblemForm;
