const LoginFloatingInput = ({ id, type = "text", value, onChange, label, autoComplete }) => (
  <div className="relative group">
    <input
      autoComplete={autoComplete}
      type={type}
      id={id}
      placeholder=" "
      value={value}
      onChange={onChange}
      className="peer w-full px-0 py-4 text-slate-900 bg-transparent border-0 border-b-2 border-slate-200 focus:outline-none focus:border-purple-500 transition-all duration-500 group-hover:border-slate-300"
      required
    />
    <label
      htmlFor={id}
      className={`absolute left-0 top-4 transition-all duration-500 pointer-events-none
        peer-placeholder-shown:text-base peer-placeholder-shown:text-slate-400
        peer-focus:-top-6 peer-focus:text-sm peer-focus:text-purple-500 peer-focus:font-medium
        peer-valid:-top-6 peer-valid:text-sm peer-valid:text-purple-500 peer-valid:font-medium
        ${value !== "" ? "-top-6 text-sm text-purple-500 font-medium" : ""}`}
    >
      {label}
    </label>
    <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500 peer-focus:w-full"></div>
  </div>
);
export default LoginFloatingInput;
