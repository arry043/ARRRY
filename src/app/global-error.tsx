'use client';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-white p-6 font-sans text-[#2C313B]">
        <div className="max-w-md rounded-[6px] border border-[#E5E9E8] bg-white p-8 text-center">
          <h1 className="text-xl font-medium">Application Error</h1>
          <p className="mt-2 text-sm text-[#5E6873]">
            An unexpected error occurred. Please reload the page to continue.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 inline-flex h-10 items-center justify-center rounded-[4px] bg-[#007862] px-4 text-sm font-medium text-white hover:bg-[#006653] cursor-pointer"
          >
            Reload Application
          </button>
        </div>
      </body>
    </html>
  );
}
