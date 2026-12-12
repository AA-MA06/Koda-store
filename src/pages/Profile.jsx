
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { Mail, Phone, MapPin, Lock, LogOut, Plus } from 'lucide-react';

import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const API = {
  me: '/auth/me',
  user: (id) => `/users/${id}`,
  logout: '/auth/logout',
  sendOtp: '/auth/forgot-password/send-otp',
  verifyOtp: '/auth/forgot-password/verify-otp',
};

const userId = (u) => u?._id || u?.id;
const msg = (err, fallback) =>
  err.response?.data?.message || fallback;

const card =
  'rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800';

const input =
  'w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-600 dark:bg-slate-900 dark:text-white';

const errText = 'mt-1 text-xs text-red-500 dark:text-red-400';

const btnPrimary =
  'inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60';

const btnOutline =
  'rounded-lg border border-indigo-600 px-5 py-2.5 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 dark:border-indigo-400 dark:text-indigo-300 dark:hover:bg-slate-700';

/* ---------- بيانات المستخدم ---------- */

function ProfileCard({ user, onUpdated }) {
  const [editing, setEditing] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      username: user?.username || '',
      phone: user?.phone || '',
    },
  });

  useEffect(() => {
    reset({
      username: user?.username || '',
      phone: user?.phone || '',
    });
  }, [user, reset]);

  const onSubmit = async (values) => {
    try {
      const { data } = await api.patch(
        API.user(userId(user)),
        values
      );

      onUpdated({
        ...user,
        ...values,
        ...(data?.user || {}),
      });

      toast.success('Profile updated');
      setEditing(false);
    } catch (err) {
      toast.error(msg(err, 'Could not update profile'));
    }
  };

  return (
    <section className={card}>
      <div className="flex items-center gap-5">
        {user?.avatar ? (
          <img
            src={user.avatar}
            alt="Profile"
            className="h-24 w-24 rounded-full object-cover"
          />
        ) : (
          <div className="grid h-24 w-24 place-items-center rounded-full bg-indigo-100 text-3xl font-bold uppercase text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
            {user?.username?.[0] || '?'}
          </div>
        )}

        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            {user?.username}
          </h2>

          <p className="text-slate-500 dark:text-slate-400">
            {user?.email}
          </p>

          <p className="text-sm capitalize text-indigo-600 dark:text-indigo-300">
            {user?.role}
          </p>
        </div>
      </div>

      {!editing ? (
        <>
          <ul className="mt-6 space-y-3 text-slate-700 dark:text-slate-200">
            <li className="flex items-center gap-3">
              <Mail size={18} className="text-slate-400 dark:text-slate-500" />
              {user?.email}
            </li>

            <li className="flex items-center gap-3">
              <Phone size={18} className="text-slate-400" />
              {user?.phone || '—'}
            </li>
          </ul>

          <button
            onClick={() => setEditing(true)}
            className={`${btnOutline} mt-6`}
          >
            Edit Profile
          </button>
        </>
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-6 space-y-4"
        >
          <div>
            <input
              className={input}
              placeholder="Username"
              {...register('username', {
                required: 'Username is required',
                minLength: {
                  value: 3,
                  message: 'At least 3 characters',
                },
              })}
            />

            {errors.username && (
              <p className={errText}>
                {errors.username.message}
              </p>
            )}
          </div>

          <div>
            <input
              className={input}
              placeholder="Phone"
              {...register('phone', {
                required: 'Phone is required',
                pattern: {
                  value: /^\d{10,15}$/,
                  message: 'Phone must contain 10 to 15 digits',
                },
              })}
            />

            {errors.phone && (
              <p className={errText}>
                {errors.phone.message}
              </p>
            )}
          </div>

          <div className="flex gap-3">
            <button
              disabled={isSubmitting}
              className={btnPrimary}
            >
              Save
            </button>

            <button
              type="button"
              onClick={() => {
                reset();
                setEditing(false);
              }}
              className={btnOutline}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

/* ---------- العناوين ---------- */

function AddressesCard({ user }) {
  const addresses = user?.addresses || [];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = (values) => {
    // TODO: Connect when the backend supports addresses.
    toast.info('Address saving is not available yet.');
    reset();
  };

  const field = (name, label, extra = '') => (
    <div className={extra}>
      <input
        className={input}
        placeholder={label}
        {...register(name, {
          required: `${label} is required`,
        })}
      />

      {errors[name] && (
        <p className={errText}>
          {errors[name].message}
        </p>
      )}
    </div>
  );

  return (
    <section className={card}>
      <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
        <MapPin size={20} className="text-indigo-600 dark:text-indigo-400" />
        Addresses
      </h3>

      {addresses.length === 0 ? (
        <p className="mt-4 text-slate-500 dark:text-slate-400">
          No addresses yet.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {addresses.map((a, i) => (
            <li
              key={a._id || i}
              className="rounded-lg border border-slate-100 p-3 text-sm text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              {[
                a.street,
                a.building,
                a.city,
                a.country,
                a.postalCode,
              ]
                .filter(Boolean)
                .join(', ')}
            </li>
          ))}
        </ul>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-4 grid gap-4 sm:grid-cols-2"
      >
        {field('country', 'Country')}
        {field('city', 'City')}
        {field('street', 'Street')}
        {field('building', 'Building')}
        {field('postalCode', 'Postal code', 'sm:col-span-2')}

        <div className="sm:col-span-2">
          <button className={btnPrimary}>
            <Plus size={16} />
            Add Address
          </button>
        </div>
      </form>
    </section>
  );
}

/* ---------- تغيير الباسورد عن طريق OTP ---------- */

function PasswordCard({ email }) {
  const [step, setStep] = useState(0);
  const [sending, setSending] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const sendCode = async () => {
    setSending(true);

    try {
      await api.post(API.sendOtp, { email });

      toast.success('We sent a code to your email');
      setStep(1);
    } catch (err) {
      toast.error(msg(err, 'Could not send the code'));
    } finally {
      setSending(false);
    }
  };

  const onSubmit = async ({ otp, newPassword }) => {
    try {
      await api.post(API.verifyOtp, {
        email,
        otp,
        newPassword,
      });

      toast.success('Password changed');
      reset();
      setStep(0);
    } catch (err) {
      toast.error(msg(err, 'Invalid or expired code'));
    }
  };

  return (
    <section className={card}>
      <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
        <Lock size={20} className="text-indigo-600 dark:text-indigo-400" />
        Change Password
      </h3>

      {step === 0 ? (
        <button
          onClick={sendCode}
          disabled={sending}
          className={`${btnOutline} mt-4 disabled:opacity-60`}
        >
          {sending ? 'Sending...' : 'Change Password'}
        </button>
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-4 space-y-4"
        >
          <div>
            <input
              className={input}
              placeholder="Code from your email"
              {...register('otp', {
                required: 'Code is required',
              })}
            />

            {errors.otp && (
              <p className={errText}>
                {errors.otp.message}
              </p>
            )}
          </div>

          <div>
            <input
              type="password"
              className={input}
              placeholder="New password"
              {...register('newPassword', {
                required: 'New password is required',
                minLength: {
                  value: 8,
                  message: 'At least 8 characters',
                },
              })}
            />

            {errors.newPassword && (
              <p className={errText}>
                {errors.newPassword.message}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              disabled={isSubmitting}
              className={btnPrimary}
            >
              Save
            </button>

            <button
              type="button"
              onClick={sendCode}
              className={btnOutline}
            >
              Resend code
            </button>

            <button
              type="button"
              onClick={() => {
                reset();
                setStep(0);
              }}
              className={btnOutline}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

/* ---------- الصفحة الرئيسية ---------- */

export default function Profile() {
  const { user: authUser, logout } = useAuth();

  const [user, setUser] = useState(authUser);
  const [loading, setLoading] = useState(!authUser);

  useEffect(() => {
    if (authUser) {
      setUser(authUser);
      setLoading(false);
      return;
    }

    let active = true;

    api
      .get(API.me)
      .then(({ data }) => {
        if (active) {
          setUser(data?.user || data?.data?.user || data);
        }
      })
      .catch(() => {
        if (active) {
          toast.error('Could not load profile');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [authUser]);

  const handleLogout = async () => {
    try {
      await api.post(API.logout);
    } catch {
      // Continue logging out even if the API request fails.
    }

    logout();
  };

  if (loading) {
    return (
      <p className="py-20 text-center text-slate-500 dark:text-slate-400">
        Loading...
      </p>
    );
  }

  if (!user) {
    return (
      <p className="py-20 text-center text-red-500 dark:text-red-400">
        Could not load profile.
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
        My Profile
      </h1>

      <ProfileCard
        user={user}
        onUpdated={setUser}
      />

      <AddressesCard user={user} />

      <PasswordCard email={user.email} />

      <button
        onClick={handleLogout}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-3 font-semibold text-white hover:bg-red-700"
      >
        <LogOut size={18} />
        Logout
      </button>
    </div>
  );
}
