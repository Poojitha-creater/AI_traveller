import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export default function TripPage() {
  const router = useRouter();
  const { id } = router.query;
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newActivity, setNewActivity] = useState('');

  useEffect(() => {
    if (!id) return;
    const token = localStorage.getItem('token');
    if (!token) return router.push('/login');
    async function load() {
      try {
        const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        const res = await fetch(base + '/api/trips/' + id, { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) throw await res.json();
        const data = await res.json();
        setTrip(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  async function addActivity(dayNumber) {
    if (!newActivity) return;
    const token = localStorage.getItem('token');
    const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const res = await fetch(base + `/api/trips/${id}/activity`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ dayNumber, activity: newActivity })
    });
    const data = await res.json();
    if (!res.ok) return alert(data.msg || 'Failed');
    setTrip(data);
    setNewActivity('');
  }

  async function removeActivity(dayNumber, idx) {
    const token = localStorage.getItem('token');
    const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const res = await fetch(base + `/api/trips/${id}/activity`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ dayNumber, activityIndex: idx })
    });
    const data = await res.json();
    if (!res.ok) return alert(data.msg || 'Failed');
    setTrip(data);
  }

  async function regenerate(dayNumber) {
    const token = localStorage.getItem('token');
    const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const res = await fetch(base + `/api/trips/${id}/regenerate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ dayNumber })
    });
    const data = await res.json();
    if (!res.ok) return alert(data.msg || 'Failed');
    setTrip(data);
  }

  async function createPublicLink() {
    const token = localStorage.getItem('token');
    const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const res = await fetch(base + `/api/trips/${id}/share`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ type: 'public' })
    });
    const data = await res.json();
    if (!res.ok) return alert(data.msg || 'Failed to create link');
    prompt('Public link (copy):', data.publicLink);
  }

  async function shareWithEmail(email) {
    if (!email) return alert('Provide email');
    const token = localStorage.getItem('token');
    const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const res = await fetch(base + `/api/trips/${id}/share`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ type: 'user', email })
    });
    const data = await res.json();
    if (!res.ok) return alert(data.msg || 'Failed to share');
    alert(data.msg || 'Shared');
  }

  if (loading) return <div className="p-8">Loading...</div>;
  if (!trip) return <div className="p-8">Trip not found</div>;

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-3xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">{trip.destination} • {trip.days} days</h1>
            <div className="text-sm text-gray-600">Budget: {trip.budgetType}</div>
          </div>
        </header>

        <section className="bg-white p-6 rounded shadow mb-6">
          <h2 className="text-xl font-semibold mb-4">Itinerary</h2>
          {trip.itinerary.map(day => (
            <div key={day.dayNumber} className="mb-4 border p-3 rounded">
              <div className="flex items-center justify-between mb-2">
                <div className="font-semibold">Day {day.dayNumber}</div>
                <div>
                  <button onClick={() => regenerate(day.dayNumber)} className="text-sm bg-yellow-400 px-2 py-1 rounded mr-2">Regenerate</button>
                </div>
              </div>
              <ul className="pl-4 list-disc">
                {day.activities.map((a, i) => (
                  <li key={i} className="flex items-center justify-between">
                    <span>{a}</span>
                    <button onClick={() => removeActivity(day.dayNumber, i)} className="text-red-500 text-sm">Remove</button>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex gap-2">
                <input value={newActivity} onChange={e => setNewActivity(e.target.value)} placeholder="Add activity" className="flex-1 p-2 border rounded" />
                <button onClick={() => addActivity(day.dayNumber)} className="bg-blue-600 text-white px-3 py-1 rounded">Add</button>
              </div>
            </div>
          ))}
        </section>

        <section className="bg-white p-6 rounded shadow">
          <h2 className="text-xl font-semibold mb-4">Estimated Budget</h2>
          {trip.estimatedBudget ? (
            <div>
              <div>Flights: ${trip.estimatedBudget.flights}</div>
              <div>Accommodation: ${trip.estimatedBudget.accommodation}</div>
              <div>Food: ${trip.estimatedBudget.food}</div>
              <div>Activities: ${trip.estimatedBudget.activities}</div>
              <div className="font-bold mt-2">Total: ${trip.estimatedBudget.total}</div>
            </div>
          ) : <div>No budget available</div>}
        </section>
        {trip.hotels && trip.hotels.length > 0 && (
          <section className="bg-white p-6 rounded shadow mt-6">
            <h2 className="text-xl font-semibold mb-4">Recommended Hotels</h2>
            <ul>
              {trip.hotels.map((h, i) => (
                <li key={i} className="mb-2">
                  <div className="font-semibold">{h.name}</div>
                  <div className="text-sm text-gray-600">{h.level}</div>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className="bg-white p-6 rounded shadow mt-6">
          <h2 className="text-xl font-semibold mb-4">Share Trip</h2>
          <div className="flex gap-2 mb-2">
            <button onClick={createPublicLink} className="bg-indigo-600 text-white px-3 py-1 rounded">Create Public Link</button>
            <div className="flex-1">
              <input id="shareEmail" placeholder="Invite by email" className="w-full p-2 border rounded" />
            </div>
            <button onClick={() => shareWithEmail(document.getElementById('shareEmail').value)} className="bg-blue-600 text-white px-3 py-1 rounded">Share</button>
          </div>
          <div className="text-sm text-gray-600">Public links are read-only. Invited users can view the trip in their dashboard.</div>
        </section>
      </div>
    </main>
  );
}
