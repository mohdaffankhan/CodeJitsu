import React from "react";
import { ChevronDown } from "lucide-react";

interface FormSectionProps {
  title: string;
  expanded: boolean;
  toggle: () => void;
  action?: React.ReactNode;
  children: React.ReactNode;
}

const FormSection: React.FC<FormSectionProps> = ({ title, expanded, toggle, action, children }) => (
  <div className="p-6">
    <div className="flex items-center justify-between cursor-pointer" onClick={toggle}>
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
        <ChevronDown className={`w-5 h-5 transition-transform ${expanded ? "rotate-0" : "-rotate-90"}`} />
        {title}
      </h2>
      {action && <div onClick={(e) => e.stopPropagation()}>{action}</div>}
    </div>
    {expanded && <div className="mt-6 space-y-6">{children}</div>}
  </div>
);

export default FormSection;
