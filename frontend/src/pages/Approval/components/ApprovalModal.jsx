import { useState, useRef, useEffect } from "react";
import { X, Pencil } from "lucide-react";
import { useAlert } from "../../../context/Alert/useAlert";
import { API_BASE_URL } from "../../../utils/constants";

const AutoResizingTextarea = ({ value, onChange, editable }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.style.height = "auto";
      ref.current.style.height = ref.current.scrollHeight + "px";
    }
  }, [value]);

  return (
    <textarea
      ref={ref}
      value={value}
      onChange={editable ? onChange : undefined}
      readOnly={!editable}
      rows={1}
      className={`w-full rounded-md p-3 border ${
        editable
          ? "border-slate-300 bg-white"
          : "border-transparent bg-slate-100 text-slate-900"
      } resize-none overflow-hidden`}
      style={{ minHeight: "150px" }}
    />
  );
};
const categoryOptions = [
  { value: "uncategorized", label: "Uncategorized" },
  { value: "finance", label: "Finance" },
  { value: "vehicle", label: "Vehicle" },
  { value: "after_appointment", label: "After Appointment" },
  { value: "dealer_info", label: "Dealer Info" },
];

const ApprovalModal = ({ selectedItem, onClose, onApprove, onReject }) => {
  const { showAlert } = useAlert();
  const [isEditing, setIsEditing] = useState(false);
  const [editedQuestion, setEditedQuestion] = useState("");
  const [editedAnswer, setEditedAnswer] = useState("");
  const [editedCategory, setEditedCategory] = useState("");

  useEffect(() => {
    if (selectedItem) {
      const cat =
        !selectedItem.metadata.category ||
        selectedItem.metadata.category === "uncategorized"
          ? "uncategorized"
          : selectedItem.metadata.category;
      setEditedCategory(cat);
    }
  }, [selectedItem]);

  if (!selectedItem) return null;

  const getStatusBadge = (status) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      approved: "bg-green-100 text-green-800 border-green-200",
      rejected: "bg-red-100 text-red-800 border-red-200",
    };
    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-medium border ${styles[status]} capitalize`}
      >
        {status}
      </span>
    );
  };

  const startEditing = () => {
    setEditedQuestion(selectedItem.metadata.question);
    setEditedAnswer(selectedItem.metadata.answer);
    const cat =
      !selectedItem.metadata.category ||
      selectedItem.metadata.category === "uncategorized"
        ? "uncategorized"
        : selectedItem.metadata.category;
    setEditedCategory(cat);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
  };

  const handleClose = () => {
    setIsEditing(false);
    onClose();
  };

  const saveChanges = async () => {
    const token = localStorage.getItem("token");

    const wasEdited =
      editedQuestion !== selectedItem.metadata.question ||
      editedAnswer !== selectedItem.metadata.answer;

    try {
      const response = await fetch(
        `${API_BASE_URL}/approval/edit/${selectedItem.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            question: editedQuestion,
            answer: editedAnswer,
            category: editedCategory,
            edited: wasEdited ? true : false,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to save changes");
      }

      selectedItem.metadata.question = editedQuestion;
      selectedItem.metadata.answer = editedAnswer;
      selectedItem.metadata.category = editedCategory;
      if (wasEdited) selectedItem.metadata.edited = true;

      setIsEditing(false);
      showAlert("Changes saved successfully", "success");
    } catch (err) {
      console.error("Error updating response", err);
      showAlert("Error saving changes", "error");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white backdrop-blur-xl border border-white/20 rounded-3xl p-8 max-w-2xl w-full max-h-[82vh] overflow-y-auto shadow-2xl shadow-purple-500/20">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-light text-slate-900">Response Details</h3>
          <div className="flex items-center space-x-2">
            {!isEditing && (
              <button
                onClick={startEditing}
                className="text-slate-600 hover:text-slate-800 p-2 cursor-pointer"
                title="Edit"
              >
                <Pencil className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={handleClose}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5 text-slate-600" />
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700 mb-2 bg-white px-1 inline-block">
              Question
            </label>
            <input
              type="text"
              className={`w-full rounded-md p-3 border ${
                isEditing
                  ? "border-slate-300 bg-white"
                  : "border-transparent bg-slate-100 text-slate-900"
              }`}
              value={isEditing ? editedQuestion : selectedItem.metadata.question}
              onChange={(e) => setEditedQuestion(e.target.value)}
              readOnly={!isEditing}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 mb-2 bg-white px-1 inline-block">
              Answer
            </label>
            <AutoResizingTextarea
              value={isEditing ? editedAnswer : selectedItem.metadata.answer}
              onChange={(e) => setEditedAnswer(e.target.value)}
              editable={isEditing}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 mb-2 bg-white px-1 inline-block">
              Category
            </label>
            <select
              className={`w-full rounded-md p-3 border ${
                isEditing
                  ? "border-slate-300 bg-white"
                  : "border-transparent bg-slate-100 text-slate-900"
              }`}
              value={editedCategory}
              onChange={(e) => setEditedCategory(e.target.value)}
              disabled={!isEditing}
            >
              {categoryOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-6 mt-4">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 bg-white px-1 inline-block">
                Source
              </label>
              <p className="ml-1 text-slate-900">{selectedItem.metadata.source}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 bg-white px-1 inline-block">
                Date
              </label>
              <p className="ml-1 text-slate-900">
                {new Date(selectedItem.metadata.date).toLocaleString()}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 bg-white px-1 inline-block">
                Usage Count
              </label>
              <p className="ml-1 text-slate-900">{selectedItem.metadata.usage_count}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 bg-white px-1 inline-block">
                Status
              </label>
              <div>{getStatusBadge(selectedItem.metadata.status)}</div>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 bg-white px-1 inline-block">
                Edition
              </label>
              <p className="ml-1 text-slate-900">
                {selectedItem.metadata.edited
                  ? "Edited by user"
                  : "No changes"}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-300 flex justify-end space-x-4">
          {isEditing ? (
            <>
              <button
                onClick={saveChanges}
                className="px-6 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition cursor-pointer"
              >
                Save
              </button>
              <button
                onClick={cancelEditing}
                className="px-6 py-2 rounded-xl bg-slate-300 text-slate-800 hover:bg-slate-400 transition cursor-pointer"
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => {
                  onApprove(selectedItem.id);
                  onClose();
                }}
                className="w-50 px-6 py-2 rounded-xl bg-green-600 text-white hover:bg-green-700 transition cursor-pointer"
              >
                Approve
              </button>
              <button
                onClick={() => {
                  onReject(selectedItem.id);
                  onClose();
                }}
                className="w-50 px-6 py-2 rounded-xl bg-red-600 text-white hover:bg-red-700 transition cursor-pointer"
              >
                Reject
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApprovalModal;
