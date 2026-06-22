import { useState } from 'react';
import { useRouter } from 'next/router';

export default function NewTrip() {
  const [form, setForm] = useState({ destination: '', days: 3, budgetType: 'Medium', interests: [] });
  const [error, setError] = useState('');
  const router = useRouter();

  const interestOptions = ['Food', 'Culture', 'Adventure', 'Shopping', 'Relaxation'];

  function toggleInterest(i) {
    setForm(s => ({ ...s, interests: s.interests.includes(i) ? s.interests.filter(x => x !== i) : [...s.interests, i] }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw data;
      router.push(`/trip/${data._id}`);
    } catch (err) {
      setError(err.msg || 'Failed to create trip');
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center">
      <form onSubmit={handleSubmit} className="w-full max-w-lg p-8 bg-white rounded shadow">
        <h2 className="text-xl font-bold mb-4">Create Trip</h2>
        {error && <div className="text-red-600 mb-2">{error}</div>}
        <label className="block mb-2">Destination
          <input value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} className="w-full p-2 border rounded mt-1" required />
        </label>
        <label className="block mb-2">Days
          <input type="number" min={1} value={form.days} onChange={e => setForm({ ...form, days: Number(e.target.value) })} className="w-full p-2 border rounded mt-1" required />
        </label>
        <label className="block mb-2">Budget
          <select value={form.budgetType} onChange={e => setForm({ ...form, budgetType: e.target.value })} className="w-full p-2 border rounded mt-1">
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </label>
        <div className="mb-4">
          <div className="mb-2">Interests</div>
          <div className="flex flex-wrap gap-2">
            {interestOptions.map(i => (
              <button type="button" key={i} onClick={() => toggleInterest(i)} className={`px-3 py-1 border rounded ${form.interests.includes(i) ? 'bg-blue-600 text-white' : 'bg-white'}`}>
                {i}
              </button>
            ))}
          </div>
        </div>
        <button className="w-full bg-green-600 text-white p-2 rounded">Generate Itinerary</button>
      </form>
    </main>
  );
}
