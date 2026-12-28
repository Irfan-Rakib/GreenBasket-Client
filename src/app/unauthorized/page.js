import Link from "next/link";

export default function Unauthorized() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center py-24 px-4 text-center">
      <div className="max-w-md">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
          <span className="text-red-600 text-2xl">🔒</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Unauthorized Access</h1>
        <p className="text-gray-500 mb-8">You don&apos;t have permission to access this page.</p>
        <Link href="/" className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors">
          Return to Home
        </Link>
      </div>
    </div>
  );
}
