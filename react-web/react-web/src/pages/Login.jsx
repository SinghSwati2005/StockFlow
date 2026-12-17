
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  Boxes,
  ShieldCheck
} from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }

    // UI-only login: no backend authentication is performed.
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F6F6F0] flex items-center justify-center p-5 relative overflow-hidden">

      {/* Background Decoration */}
      <div className="absolute -top-32 -right-24 w-96 h-96 rounded-full bg-[#E8F0D9] blur-3xl opacity-70" />
      <div className="absolute -bottom-40 -left-28 w-96 h-96 rounded-full bg-[#E5EBDD] blur-3xl opacity-70" />

      <div className="w-full max-w-md relative z-10">

        {/* Brand */}
        <div className="text-center mb-8">
          <div className="w-[72px] h-[72px] rounded-[22px] bg-[#263226] text-[#C4E77A] flex items-center justify-center mx-auto shadow-xl shadow-[#263226]/15">
            <Package size={34} strokeWidth={1.8} />
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[#263226] mt-5">
            StockFlow
          </h1>

          <p className="text-[#879286] text-sm mt-2">
            Product & Inventory Management
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-[26px] shadow-xl shadow-[#263226]/5 p-7 sm:p-9 border border-[#E8EADF]">

          <div className="mb-7">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-7 h-[3px] rounded-full bg-[#C4E77A]" />
              <span className="text-[10px] uppercase tracking-[2px] font-bold text-[#82936E]">
                ADMIN WORKSPACE
              </span>
            </div>

            <h2 className="text-2xl font-bold text-[#263226]">
              Welcome back.
            </h2>

            <p className="text-sm text-[#929B8B] mt-2 leading-6">
              Sign in to access your inventory workspace and manage your operations.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">

            {error && (
              <div className="bg-[#F9E8E6] border border-[#E8C6C2] text-[#A83232] p-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            {/* Email */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-[#66745F]">
                Email Address
              </label>

              <div className="relative mt-2">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#929B8B]"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  placeholder="Enter your email"
                  className="w-full bg-[#FAFBF7] border border-[#E5E8DD] rounded-xl pl-12 pr-4 py-3.5 text-sm text-[#263226] outline-none transition focus:border-[#9CB96B] focus:ring-2 focus:ring-[#C4E77A]/25 placeholder:text-[#A6AEA0]"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold uppercase tracking-wide text-[#66745F]">
                  Password
                </label>
              </div>

              <div className="relative mt-2">
                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#929B8B]"
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="Enter your password"
                  className="w-full bg-[#FAFBF7] border border-[#E5E8DD] rounded-xl pl-12 pr-12 py-3.5 text-sm text-[#263226] outline-none transition focus:border-[#9CB96B] focus:ring-2 focus:ring-[#C4E77A]/25 placeholder:text-[#A6AEA0]"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#929B8B] hover:text-[#354333] transition"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />
                  }
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full bg-[#263226] hover:bg-[#3B4B38] text-white rounded-xl py-3.5 font-semibold text-sm transition flex items-center justify-center gap-2 shadow-lg shadow-[#263226]/10 group"
            >
              Sign In
              <ArrowRight
                size={17}
                className="text-[#C4E77A] group-hover:translate-x-1 transition"
              />
            </button>
          </form>

          {/* Security Note */}
          <div className="mt-7 pt-5 border-t border-[#EFF0E9] flex items-center justify-center gap-2">
            <ShieldCheck size={15} className="text-[#82936E]" />
            <p className="text-xs text-[#929B8B]">
              Demo interface · Authentication is not connected
            </p>
          </div>
        </div>

        {/* Bottom Information */}
        <div className="flex items-center justify-center gap-2 mt-7">
          <Boxes size={14} className="text-[#929B8B]" />
          <p className="text-center text-xs text-[#929B8B]">
            © 2026 StockFlow. Product & Inventory Management System.
          </p>
        </div>

      </div>
    </div>
  );
}
