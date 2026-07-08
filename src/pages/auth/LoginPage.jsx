import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
import { setCredentials } from '../../features/auth/authSlice';
import { authApi } from '../../api/auth.api';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      // 1. Make the real API call to your backend
      const result = await authApi.login(data);

      // 2. Extract token and user from your backend's specific JSON structure
      const { token, data: { user } } = result;

      // 3. Format the user object so the Dashboard Layout knows what to do with them
      let frontendRole = 'Employee'; // Default fallback

      if (user.user_type === 'SUPER_ADMIN') {
        frontendRole = 'Super Admin';
      } else if (user.assigned_system_roles && user.assigned_system_roles.length > 0) {
        // Extract the role codes from the nested backend response
        const roleCodes = user.assigned_system_roles.map(r => r.system_role.code);

        if (roleCodes.includes('ORG_ADMIN')) {
          frontendRole = 'Organization Admin';
        }
        else if (roleCodes.includes('HR_MANAGER')) {
          frontendRole = 'HR Manager';
        }
        else if (roleCodes.includes('DEPT_ADMIN')) {
          frontendRole = 'Reporting Manager';
        }
      }

      const formattedUser = {
        ...user,
        role: frontendRole,
        initials: `${user.first_name?.[0] || ''}${user.last_name?.[0] || ''}`.toUpperCase(),
      };

      // 4. Save to Redux and LocalStorage
      dispatch(setCredentials({ user: formattedUser, token }));
      toast.success('Successfully logged in!');

      // 5. Redirect to the central router handler
      navigate('/dashboard');
     

    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Failed to log in. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-card text-card-foreground p-8 rounded-xl shadow-sm border border-border">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold tracking-tight">Welcome Back</h2>
        <p className="text-muted-foreground text-sm mt-2">Sign in to the HRMS Portal</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium leading-none">Email Address</label>
          <input id="email" type="email" disabled={isLoading} className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 transition-colors border-input" {...register('email')} />
          {errors.email && <p className="text-[0.8rem] font-medium text-destructive">{errors.email.message}</p>}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium leading-none">Password</label>
          </div>
          <input id="password" type="password" disabled={isLoading} className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 transition-colors border-input" {...register('password')} />
          {errors.password && <p className="text-[0.8rem] font-medium text-destructive">{errors.password.message}</p>}
        </div>

        <button type="submit" disabled={isLoading} className="inline-flex w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 transition-colors h-10">
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {isLoading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}