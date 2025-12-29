'use client';
import { useState } from 'react';

export default function Home() {
  const [content, setContent] = useState('');
  const [ttl, setTtl] = useState('');
  const [views, setViews] = useState('');
  const [resultUrl, setResultUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResultUrl('');

    const payload = { content };
    if (ttl) payload.ttl_seconds = parseInt(ttl);
    if (views) payload.max_views = parseInt(views);

    try {
      const res = await fetch('/api/pastes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        setResultUrl(data.url);
      } else {
        alert(data.error || 'Error creating paste');
      }
    } catch (err) {
      alert('Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-lg w-full bg-white shadow-xl rounded-lg p-8">
        <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">Pastebin-Lite</h1>
        
        {!resultUrl ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Text
              </label>
              <textarea
                className="w-full p-3 border border-gray-300 rounded-md h-40 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                placeholder="Paste your code or text here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expire (Seconds)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 60"
                  className="w-full p-2 border border-gray-300 rounded-md text-gray-900"
                  value={ttl}
                  onChange={(e) => setTtl(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Views
                </label>
                <input
                  type="number"
                  placeholder="e.g. 5"
                  className="w-full p-2 border border-gray-300 rounded-md text-gray-900"
                  value={views}
                  onChange={(e) => setViews(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold p-3 rounded-md transition duration-200"
            >
              {loading ? 'Creating...' : 'Create Paste'}
            </button>
          </form>
        ) : (
          <div className="bg-green-50 border border-green-200 rounded-md p-6 text-center">
            <p className="text-green-800 font-medium mb-4">Paste created successfully!</p>
            <div className="bg-white p-3 border rounded mb-4 break-all">
              <a href={resultUrl} className="text-blue-600 underline font-mono">
                {resultUrl}
              </a>
            </div>
            <button 
              onClick={() => {
                setResultUrl('');
                setContent('');
                setTtl('');
                setViews('');
              }} 
              className="text-sm text-gray-500 underline hover:text-gray-700">
              Create another paste
            </button>
          </div>
        )}
      </div>
    </main>
  );
}