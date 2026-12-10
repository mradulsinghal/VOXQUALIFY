import { Suspense } from 'react';
import { SignUp } from '@clerk/nextjs';

export const instant = false;

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-[#f7f3eb] flex items-center justify-center px-4 py-12">
      <Suspense fallback={null}>
        <SignUp
          routing="path"
          path="/signup"
          signInUrl="/login"
          fallbackRedirectUrl="/dashboard"
        />
      </Suspense>
    </div>
  );
}
