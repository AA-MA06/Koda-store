import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { toast } from 'react-toastify';
import { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const redirectTo = location.state?.from?.pathname || '/';

  const onSubmit = async ({ email, password }) => {
    setError('');
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err);
      setError(msg);
      toast.error(msg);
    }
  };

  const wrap = 'flex items-center gap-3 rounded-xl border border-line bg-surface-2 px-4 py-3 focus-within:border-accent';
  const input = 'w-full bg-transparent text-fg placeholder:text-muted outline-none';

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md items-center px-4 py-12">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="w-full space-y-5 rounded-3xl border border-line bg-surface p-8 shadow-sm">
        <img src="/logo.png" alt="Seven Store" className="mx-auto h-20 rounded bg-white" />
        <div className="text-center">
          <h1 className="text-3xl font-bold text-fg">Welcome Back</h1>
          <p className="mt-2 text-muted">Sign in to continue shopping</p>
        </div>

        {error && <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-500">{error}</div>}

        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-semibold text-fg-soft">Email Address</label>
          <div className={wrap}>
            <Mail size={20} className="text-muted" />
            <input id="email" type="email" autoComplete="email" placeholder="Enter your email" className={input}
              {...register('email', {
                required: 'Enter your email address.',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address.' },
              })} />
          </div>
          {errors.email && <p className="mt-1 text-sm text-rose-500">{errors.email.message}</p>}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-semibold text-fg-soft">Password</label>
            <Link to="/forgot-password" className="text-sm text-accent hover:underline">Forgot password?</Link>
          </div>
          <div className={wrap}>
            <Lock size={20} className="text-muted" />
            <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password"
              placeholder="Enter your password" className={input}
              {...register('password', { required: 'Enter your password.', minLength: { value: 6, message: 'Password must be at least 6 characters.' } })} />
            <button type="button" onClick={() => setShowPassword((s) => !s)} aria-label="Show or hide password" className="text-muted hover:text-fg">
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-sm text-rose-500">{errors.password.message}</p>}
        </div>

        <button type="submit" disabled={isSubmitting}
          className="w-full rounded-xl bg-accent py-3.5 font-semibold text-accent-fg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">
          {isSubmitting ? 'Signing in...' : 'Sign In'}
        </button>

        <p className="text-center text-sm text-muted">
          New here? <Link to="/register" className="font-semibold text-accent hover:underline">Create an account</Link>
        </p>
      </form>
    </div>
  );
}
