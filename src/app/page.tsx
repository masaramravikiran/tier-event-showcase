// app/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useUser, SignInButton } from '@clerk/nextjs';
import { supabase } from './supabaseClient';

type Event = {
  id: string;
  title: string;
  description: string;
  event_date: string;
  image_url: string;
  tier: 'free' | 'silver' | 'gold' | 'platinum';
};

export default function HomePage() {
  const { user, isLoaded } = useUser();
  const [events, setEvents] = useState<Event[]>([]);
  const tierOrder = ['free', 'silver', 'gold', 'platinum'];

  useEffect(() => {
    if (!isLoaded || !user) return;
    // Determine allowed tiers for the user
    const userTier = (user.publicMetadata.tier as string) || 'free';
    const maxIndex = tierOrder.indexOf(userTier);
    const allowedTiers = tierOrder.slice(0, maxIndex + 1);

    // Fetch events with tier in allowedTiers
    const fetchEvents = async () => {
      const { data, error } = await supabase
        .from<Event>('events')
        .select('*')
        .in('tier', allowedTiers)
        .order('event_date', { ascending: true });
      if (error) {
        console.error('Error fetching events:', error);
      } else if (data) {
        setEvents(data);
      }
    };
    fetchEvents();
  }, [isLoaded, user]);

  // While loading or not signed in
  if (!isLoaded) return <div>Loading...</div>;
  if (!user) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4">You must be signed in to view events.</p>
        <SignInButton>
          <button className="px-4 py-2 bg-blue-600 text-white rounded">Sign In</button>
        </SignInButton>
      </div>
    );
  }

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold mb-6">Your Events ({user.publicMetadata.tier} tier)</h1>
      {events.length === 0 ? (
        <p>No events available for your tier.</p>
      ) : (
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {events.map(evt => (
            <div key={evt.id} className="border rounded-lg shadow p-4 bg-white">
              <img
                src={evt.image_url}
                alt={evt.title}
                className="h-40 w-full object-cover mb-4 rounded"
              />
              <h2 className="text-xl font-semibold mb-2">{evt.title}</h2>
              <p className="text-sm text-gray-600 mb-1">
                {new Date(evt.event_date).toLocaleString()}
              </p>
              <span className={badgeClass(evt.tier)}>{evt.tier.toUpperCase()}</span>
              <p className="mt-2 text-gray-700">{evt.description}</p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

// Helper to choose a color badge for each tier
function badgeClass(tier: string) {
  const colors: Record<string, string> = {
    free: 'bg-green-100 text-green-800',
    silver: 'bg-gray-200 text-gray-800',
    gold: 'bg-yellow-100 text-yellow-800',
    platinum: 'bg-indigo-100 text-indigo-800',
  };
  return `inline-block px-2 py-1 text-xs font-semibold rounded ${colors[tier]}`;
}
