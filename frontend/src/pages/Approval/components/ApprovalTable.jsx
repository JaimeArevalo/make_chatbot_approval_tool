import { Eye, Check, X, Calendar } from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { SortIcon } from "./SortIcon";

const ApprovalTable = ({
  data,
  loading,
  sortConfig,
  handleSort,
  handleApprove,
  handleReject,
  setSelectedItem,
}) => {
  return (
    <div
      className="overflow-auto bg-white/40 backdrop-blur-sm rounded-2xl border border-white/20 h-75"
      style={{ scrollbarGutter: "stable" }}
    >
      <div className="overflow-x-auto">
        <table className="w-full">
          <colgroup>
            <col style={{ width: "45%" }} />
            <col style={{ width: "10%" }} />
            <col style={{ width: "10%" }} />
            <col style={{ width: "10%" }} />
            <col style={{ width: "10%" }} />
            <col style={{ width: "15%" }} />
          </colgroup>

          <thead className="bg-gradient-to-r from-slate-50/80 to-purple-50/80">
            <tr>
              {[
                { label: "Question", key: "question" },
                { label: "Source", key: "source" },
                {
                  label: "Date",
                  key: "date",
                  icon: <Calendar className="w-4 h-4" />,
                },
                { label: "Usage", key: "usage_count" },
                { label: "Status", key: "status" },
              ].map(({ label, key, icon }) => (
                <th
                  key={key}
                  onClick={() => handleSort(key)}
                  className="group px-6 py-4 text-left text-sm font-medium text-slate-700 cursor-pointer hover:bg-white/20 transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    {icon}
                    <span>{label}</span>
                    <SortIcon sortConfig={sortConfig} column={key} />
                  </div>
                </th>
              ))}
              <th className="px-6 py-4 text-sm font-medium text-slate-700 text-left">
                Category
              </th>
              <th className="px-6 py-4 text-right text-sm font-medium text-slate-700">
                Actions
              </th>
            </tr>
          </thead>

          {loading ? (
            <tbody className="divide-y divide-white/20">
              <tr>
                <td colSpan={6} className="p-0">
                  <div className="space-y-6">
                    <div className="bg-white/70 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-lg shadow-purple-500/5">
                      <div className="flex items-center justify-center py-16">
                        <div className="flex flex-col items-center space-y-4">
                          <div className="w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
                          <p className="text-slate-600 font-light">
                            Loading...
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody className="divide-y divide-white/20">
              {data.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-white/20 transition-colors duration-200"
                >
                  <td className="px-6 py-2 max-w-xs truncate">
                    {item.metadata.question}
                  </td>
                  <td className="px-6 py-2">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                      {item.metadata.source}
                    </span>
                  </td>
                  <td className="px-6 py-2 text-sm text-slate-600">
                    {new Date(item.metadata.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-2">
                    <span className="inline-flex items-center justify-center w-8 h-8 bg-purple-100 text-purple-800 rounded-full text-xs font-bold">
                      {item.metadata.usage_count}
                    </span>
                  </td>
                  <td className="px-6 py-2">
                    <StatusBadge status={item.metadata.status} />
                  </td>
                  <td className="px-6 py-2 text-left">
                    {item.metadata.category ? (
                      <span className="inline-block px-2 py-1 rounded bg-slate-100 text-slate-800 text-xs font-semibold capitalize text-center">

                        {item.metadata.category.replaceAll("_", " ")}
                      </span>
                    ) : (
                      <span className="inline-block px-2 py-1 rounded bg-slate-100 text-slate-800 text-xs font-semibold text-center">
                        Uncategorized
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-2">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => handleApprove(item.id)}
                        className="p-2 text-green-600 hover:text-green-700 hover:bg-green-100 rounded-lg transition-all duration-200"
                        title="Approve"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleReject(item.id)}
                        className="p-2 text-red-600 hover:text-red-700 hover:bg-red-100 rounded-lg transition-all duration-200"
                        title="Reject"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setSelectedItem(item)}
                        className="p-2 text-slate-600 hover:text-purple-600 hover:bg-purple-100 rounded-lg transition-all duration-200 cursor-pointer"
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
      </div>
    </div>
  );
};

export default ApprovalTable;
