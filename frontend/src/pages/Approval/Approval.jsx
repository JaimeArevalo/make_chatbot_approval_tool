/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import { useAlert } from "../../context/Alert/useAlert";
import ApprovalTable from "./components/ApprovalTable";
import ApprovalModal from "./components/ApprovalModal";
import ApprovalPagination from "./components/ApprovalPagination";
import ApprovalFilters from "./components/ApprovalFilters";
import { API_BASE_URL } from "../../utils/constants";

const Approval = () => {
  const { showAlert } = useAlert();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortConfig, setSortConfig] = useState({
    key: "date",
    direction: "desc",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [total, setTotal] = useState(0);
  const [selectedItem, setSelectedItem] = useState(null);

  const fetchData = async () => {
    const sortParam = `${sortConfig.key}:${sortConfig.direction}`;
    const queryParams = new URLSearchParams({
      status: statusFilter,
      category: categoryFilter,
      search: searchTerm,
      sort: sortParam,
      page: currentPage.toString(),
      limit: itemsPerPage.toString(),
    });

    const token = localStorage.getItem("token");
    setLoading(true);
    const response = await fetch(
      `${API_BASE_URL}/approval/list?${queryParams.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const json = await response.json();
    setLoading(false);
    setData(json.results);
    setTotal(json.total);
  };

  useEffect(() => {
    fetchData();
  }, [searchTerm, statusFilter, categoryFilter, sortConfig, currentPage, itemsPerPage]);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const handleApprove = async (id) => {
    const token = localStorage.getItem("token");
    const item = data.find((q) => q.id === id);

    try {
      const response = await fetch(
        `${API_BASE_URL}/approval/update/${id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: "approved",
          }),
        }
      );
      if (!response.ok) {
        throw new Error(`Error approving item`);
      }
      showAlert("Successfully approved question", "success");
      fetchData();
    } catch {
      showAlert("Error approving question, try again");
    }
  };

  const handleReject = async (id) => {
    const token = localStorage.getItem("token");
    const item = data.find((q) => q.id === id);

    try {
      const response = await fetch(
        `${API_BASE_URL}/approval/update/${id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: "rejected",
          }),
        }
      );
      if (!response.ok) {
        throw new Error(`Error rejecting item`);
      }

      showAlert("Successfully rejected question", "success");

      fetchData();
    } catch {
      showAlert("Error rejecting question, try again");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white/70 backdrop-blur-xl border border-white/20 rounded-3xl shadow-lg shadow-purple-500/5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
          <div>
            <h2 className="text-2xl font-light text-slate-900 mb-2">
              Response Management
            </h2>
            <p className="text-slate-600">
              Review and approve the system's pending responses.
            </p>
          </div>

          <div className="mt-4 lg:mt-0 flex items-center space-x-2">
            <div className="px-3 py-2 bg-gradient-to-r from-slate-900 to-purple-900 text-white rounded-xl text-sm font-medium">
              {total} items
            </div>
          </div>
        </div>

        {/* Search and filters */}
        <ApprovalFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          itemsPerPage={itemsPerPage}
          setItemsPerPage={setItemsPerPage}
          setCurrentPage={setCurrentPage}
        />

        {/* Table */}
        <ApprovalTable
          data={data}
          loading={loading}
          sortConfig={sortConfig}
          handleSort={handleSort}
          handleApprove={handleApprove}
          handleReject={handleReject}
          setSelectedItem={setSelectedItem}
        />

        {/* Pagination */}
        <ApprovalPagination
          total={total}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          setCurrentPage={setCurrentPage}
        />
      </div>

      {/* Modal */}
      <ApprovalModal
        selectedItem={selectedItem}
        onClose={() => setSelectedItem(null)}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
};

export default Approval;
