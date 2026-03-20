import { AlertCircle, CheckCircle } from "lucide-react";

const colors = {
  error: {
    bg: "bg-rose-100/80",
    border: "border-rose-300",
    text: "text-rose-800",
    icon: <AlertCircle className="w-5 h-5 text-rose-500" />,
  },
  success: {
    bg: "bg-emerald-100/80",
    border: "border-emerald-300",
    text: "text-emerald-800",
    icon: <CheckCircle className="w-5 h-5 text-emerald-500" />,
  },
};

const AlertToast = ({ message, type }) => {
  const style = colors[type] ?? colors.error;

  return (
    <div
      className={`flex items-center gap-3 px-5 py-3 rounded-xl border shadow-md backdrop-blur-xl animate-in fade-in slide-in-from-top-5 ${style.bg} ${style.border}`}
    >
      {style.icon}
      <span className={`text-sm font-medium ${style.text} whitespace-nowrap`}>{message}</span>
    </div>
  );
};

export default AlertToast;
