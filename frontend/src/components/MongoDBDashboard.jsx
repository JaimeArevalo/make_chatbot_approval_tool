const MongoDBDashboard = ({ url }) => {
  return (
    <div className="bg-white/70 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-lg shadow-purple-500/5 space-y-4">
      <div className="text-center space-y-1">
        <h2 className="text-2xl font-semibold text-slate-800">MongoDB Insights</h2>
        <p className="text-sm text-slate-500">
          Visual summary of question usage and status distribution from the last 30 days.
        </p>
      </div>
      <div className="rounded-2xl overflow-hidden">
        <iframe
          src={url}
          title="MongoDB Dashboard"
          style={{
            width: "100%",
            height: "700px",
            border: "none",
            borderRadius: "0.75rem",
          }}
          allowFullScreen
        />
      </div>
    </div>
  );
};

export default MongoDBDashboard;