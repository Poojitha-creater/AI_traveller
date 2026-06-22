import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [trips, setTrips] = useState([]);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return router.push('/login');

    async function load() {
      try {
        const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        const userRes = await fetch(base + '/api/user/me', { headers: { Authorization: `Bearer ${token}` } });
        if (!userRes.ok) throw await userRes.json();
        const userData = await userRes.json();
        setUser(userData);

        const tripsRes = await fetch(base + '/api/trips', { headers: { Authorization: `Bearer ${token}` } });
        const tripsData = await tripsRes.json();
        setTrips(tripsData || []);
      } catch (err) {
        console.error(err);
        localStorage.removeItem('token');
        router.push('/login');
      }
    }

    load();
  }, []);

  function logout() {
    localStorage.removeItem('token');
    router.push('/login');
  }

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <div>
            {user && <span className="mr-4">Hi, {user.name}</span>}
            <button onClick={logout} className="bg-red-500 text-white px-3 py-1 rounded">Logout</button>
          </div>
        </header>

        <section className="bg-white p-6 rounded shadow">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Your Trips</h2>
            <a href="/new-trip" className="bg-green-600 text-white px-3 py-1 rounded">Create Trip</a>
          </div>
          {trips.length === 0 && <p className="text-gray-600">No trips yet. Create one to get started.</p>}
          <ul>
            {trips.map(t => (
              <li key={t._id} className="border p-3 rounded mb-2">
                <a href={`/trip/${t._id}`} className="flex justify-between items-center">
                  <div>
                    <div className="font-semibold">{t.destination}</div>
                    <div className="text-sm text-gray-600">{t.days} days • {t.budgetType}</div>
                  </div>
                  <div className="text-blue-600">Open</div>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
