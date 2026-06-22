// Simple deterministic LLM stub for itinerary, budget, and hotel suggestions

function sampleActivities(destination, interests) {
  const mapping = {
    Food: [`Local food market in ${destination}`, `Street food tour in ${destination}`],
    Culture: [`Visit the main museum in ${destination}`, `Historic walking tour in ${destination}`],
    Adventure: [`Guided hiking near ${destination}`, `Kayaking trip near ${destination}`],
    Shopping: [`Shopping district stroll in ${destination}`, `Local crafts market in ${destination}`],
    Relaxation: [`Spa day in ${destination}`, `Park picnic in ${destination}`]
  };
  const acts = [];
  interests.forEach(i => {
    if (mapping[i]) acts.push(...mapping[i]);
  });
  if (acts.length === 0) acts.push(`Explore highlights of ${destination}`);
  return acts;
}

function generateItinerary({ destination, days = 3, budgetType = 'Medium', interests = [] }) {
  const activitiesPool = sampleActivities(destination, interests);
  const itinerary = [];
  for (let d = 1; d <= days; d++) {
    const activities = [];
    // rotate through pool, add 2-3 activities per day
    activities.push(activitiesPool[(d - 1) % activitiesPool.length]);
    if (activitiesPool.length > 1) activities.push(activitiesPool[(d) % activitiesPool.length]);
    if (Math.random() > 0.6) activities.push(`Hidden gem in ${destination} (local tip)`);
    itinerary.push({ dayNumber: d, activities });
  }

  // Rough budget estimation logic
  const base = budgetType === 'Low' ? 50 : budgetType === 'High' ? 200 : 100;
  const accommodation = base * days * (budgetType === 'High' ? 2 : budgetType === 'Low' ? 0.8 : 1);
  const food = 30 * days * (budgetType === 'High' ? 1.5 : budgetType === 'Low' ? 0.7 : 1);
  const activitiesCost = 20 * days;
  const flights = Math.round(300 * (Math.random() * 0.4 + 0.8));
  const estimatedBudget = {
    flights,
    accommodation: Math.round(accommodation),
    food: Math.round(food),
    activities: Math.round(activitiesCost),
    total: Math.round(flights + accommodation + food + activitiesCost)
  };

  // Simple hotel suggestions
  const hotels = [
    { name: `${destination} Budget Inn`, level: 'Budget Friendly' },
    { name: `${destination} Comfort Hotel`, level: 'Mid Range' },
    { name: `${destination} Grand Palace`, level: 'Luxury' }
  ];

  return { itinerary, estimatedBudget, hotels };
}

function regenerateDay({ destination, dayNumber, budgetType, interests }) {
  const pool = sampleActivities(destination, interests);
  const activities = [];
  activities.push(pool[(dayNumber - 1) % pool.length]);
  activities.push(pool[dayNumber % pool.length]);
  if (Math.random() > 0.5) activities.push(`Outdoor highlight near ${destination}`);
  return { dayNumber, activities };
}

module.exports = { generateItinerary, regenerateDay };
