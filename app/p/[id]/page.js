import { notFound } from 'next/navigation';
import { getPaste, updatePaste } from '../../../lib/db';

export default async function PastePage({ params }) {
  // In Next.js 15, params is a Promise, so we must await it
  const { id } = await params;
  
  const paste = await getPaste(id);

  // 1. Check if paste exists
  if (!paste) {
    return notFound();
  }

  // 2. Check Expiry (TTL)
  if (paste.expires_at && Date.now() > paste.expires_at) {
    return notFound();
  }

  // 3. Check View Limits
  if (paste.max_views) {
    if (paste.views_used >= paste.max_views) {
      return notFound();
    }
    
    // Increment view count since this visit counts as a view
    paste.views_used += 1;
    
    // Save the new view count to the database
    await updatePaste(id, paste);
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-3xl w-full bg-white shadow-lg rounded-lg p-8">
        <h1 className="text-2xl font-bold mb-4 text-gray-800">Paste Content</h1>
        
        <div className="bg-gray-100 p-6 rounded-md overflow-auto border border-gray-200">
          <pre className="whitespace-pre-wrap font-mono text-sm text-gray-800">
            {paste.content}
          </pre>
        </div>

        <div className="mt-6 flex justify-between text-sm text-gray-500 border-t pt-4">
          <span>ID: {id}</span>
          {paste.max_views && (
            <span>Remaining Views: {paste.max_views - paste.views_used}</span>
          )}
          {paste.expires_at && (
             <span>Expires: {new Date(paste.expires_at).toLocaleString()}</span>
          )}
        </div>
        
        <div className="mt-6 text-center">
          <a href="/" className="text-blue-600 hover:underline">
            Create New Paste
          </a>
        </div>
      </div>
    </div>
  );
}