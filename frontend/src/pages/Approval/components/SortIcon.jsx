import { ChevronUp, ChevronDown } from "lucide-react";

export const SortIcon = ({ sortConfig, column }) => {
  if (sortConfig.key !== column) {
    return (
      <ChevronUp className="w-4 h-4 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
    );
  }

  return sortConfig.direction === "asc" ? (
    <ChevronUp className="w-4 h-4 text-purple-600" />
  ) : (
    <ChevronDown className="w-4 h-4 text-purple-600" />
  );
};
