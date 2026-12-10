import { Suspense } from 'react';
import { SignIn } from '@clerk/nextjs';

export const instant = false;

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#f7f3eb] flex items-center justify-center px-4 py-12">
      <Suspense fallback={null}>
        <SignIn
          routing="path"
          path="/login"
          signUpUrl="/signup"
          fallbackRedirectUrl="/dashboard"
        />
      </Suspense>
    </div>
  );
}
