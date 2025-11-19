'use client';

import React, { useState } from 'react';
import { auth } from '@/utils/Api/auth';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/Authcontext';
import { Button } from '@/components/ui/button';
import type { ApiResponse, AuthData } from '@/utils/Types/auth.types';
import Link from 'next/link';

interface FormData {
  username: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
  agreeToTerms: boolean;
}

const SignUpPage = () => {
  const [formData, setFormData] = useState<FormData>({
    username: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const router = useRouter();
  const { login } = useAuth();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Client-side validation
    if (!formData.email || !formData.phoneNumber || !formData.password || !formData.username) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (!formData.agreeToTerms) {
      setError('You must agree to the Terms of Service and Privacy Policy');
      return;
    }

    const phoneRegex = /^[0-9+\-\s()]+$/;
    if (!phoneRegex.test(formData.phoneNumber.trim())) {
      setError('Please enter a valid phone number');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Fixed: Use the correct signup method signature
      const res: ApiResponse<AuthData> = await auth.signup({
        email: formData.email.trim(),
        password: formData.password,
        username: formData.username.trim(),
        phoneNumber: formData.phoneNumber.trim(),
      });

      if (!res.success) {
        setError(res.message || 'Signup failed. Please try again.');
        return;
      }

      // Auto-login & redirect
      login(res.data.user, res.data.token);
      router.push('/new-arrivals');
    } catch (err: any) {
      console.error('Signup error:', err);
      const message =
        err?.data?.message ||
        err?.message ||
        'Unable to create account. This email may already be registered.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-50 to-slate-100 relative overflow-hidden">

      {/* Background Image + Overlay */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent z-10" />
        <img
          src="https://mir-s3-cdn-cf.behance.net/project_modules/1400_webp/46ecad233815697.68b7074a33f7c.png"
          alt="Kyroxi — Fashion & Style Platform"
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* Brand — Top Left */}
      <div className="absolute top-8 left-8 z-20 hidden lg:block">
        <h1 className="text-6xl font-bold text-white tracking-tight drop-shadow-2xl ">
          Kyroxi
        </h1>
        <p className="text-xl text-white/90 mt-2 font-light tracking-wider">
          Elevate Your Style
        </p>
      </div>

      {/* Form Card */}
      <div className="relative z-30 flex-1 flex items-center justify-center px-6 py-4 lg:px-20">
        <div className="w-full max-w-md">
          {/* Mobile Title */}
          <div className="lg:hidden text-center mb-8">
            <h1 className="text-5xl font-bold text-white drop-shadow-2xl">Kyroxi</h1>
            <p className="text-white/90 mt-3 text-lg">Join the style revolution</p>
          </div>

          <div className="bg-white/96 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/30 p-8 lg:p-5">
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">
              Create Your Account
            </h2>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-300/50 text-red-700 rounded-2xl text-sm font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                
                <input
                  name="username"
                  type="text"
                  required
                  value={formData.username}
                  onChange={handleChange}
                  disabled={loading}
                  placeholder="John Doe"
                  className="w-full px-5 py-4 rounded-2xl border border-gray-300 focus:border-blue-600 focus:ring-4 focus:ring-blue-100 transition-all text-gray-900 placeholder-gray-500"
                />
              </div>

              <div>
                
                <input
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  disabled={loading}
                  placeholder="you@kyroxi.com"
                  className="w-full px-5 py-4 rounded-2xl border border-gray-300 focus:border-blue-600 focus:ring-4 focus:ring-blue-100 transition-all"
                />
              </div>

              <div>
                
                <input
                  name="phoneNumber"
                  type="tel"
                  required
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  disabled={loading}
                  placeholder="+91 98765 43210"
                  className="w-full px-5 py-4 rounded-2xl border border-gray-300 focus:border-blue-600 focus:ring-4 focus:ring-blue-100 transition-all"
                />
              </div>

              <div>
                
                <input
                  name="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  disabled={loading}
                  placeholder="••••••••••"
                  className="w-full px-5 py-4 rounded-2xl border border-gray-300 focus:border-blue-600 focus:ring-4 focus:ring-blue-100 transition-all"
                />
                <p className="mt-2 text-xs text-gray-500">Minimum 6 characters</p>
              </div>

              <div>
                
                <input
                  name="confirmPassword"
                  type="password"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  disabled={loading}
                  placeholder="••••••••••"
                  className="w-full px-5 py-4 rounded-2xl border border-gray-300 focus:border-blue-600 focus:ring-4 focus:ring-blue-100 transition-all"
                />
              </div>

              <div className="flex items-start gap-4">
                <input
                  name="agreeToTerms"
                  type="checkbox"
                  required
                  checked={formData.agreeToTerms}
                  onChange={handleChange}
                  disabled={loading}
                  className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500 mt-0.5"
                />
                <label className="text-sm text-gray-700 leading-tight">
                  I agree to the{' '}
                  <a href="#" className="font-bold text-blue-600 hover:underline">
                    Terms of Service
                  </a>{' '}
                  and{' '}
                  <a href="#" className="font-bold text-blue-600 hover:underline">
                    Privacy Policy
                  </a>
                </label>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-14 text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white rounded-2xl shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300"
              >
                {loading ? (
                  <span className="flex items-center gap-3">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Creating Account...
                  </span>
                ) : (
                  'Create Account'
                )}
              </Button>
            </form>

            <p className="mt-8 text-center text-gray-700 font-medium">
              Already have an account?{' '}
              <Link href="/auth/signin" className="text-blue-600 font-bold hover:text-blue-700 underline-offset-4 hover:underline">
                Sign in here
              </Link>
            </p>
          </div>

          {/* Mobile Footer */}
          <div className="mt-10 text-center lg:hidden">
            <p className="text-white/80 text-sm font-light">
              Join thousands already styling with Kyroxi
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;