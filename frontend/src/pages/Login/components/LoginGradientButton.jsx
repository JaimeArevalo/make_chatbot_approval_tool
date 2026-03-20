const LoginGradientButton = ({ isLoading, disabled, children }) => (
  <button
    type="submit"
    disabled={disabled}
    className="cursor-pointer group relative w-full bg-gradient-to-r from-slate-900 to-purple-900 text-white py-4 rounded-2xl font-light tracking-wide transition-all duration-500 transform hover:scale-[1.02] hover:shadow-xl hover:shadow-purple-500/25 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
  >
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
    {isLoading ? (
      <div className="flex items-center justify-center space-x-2">
        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
        <span>Signing in...</span>
      </div>
    ) : (
      children
    )}
  </button>
);
export default LoginGradientButton;
