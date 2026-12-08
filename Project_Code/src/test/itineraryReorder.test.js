import { describe, expect, it } from 'vitest';
import { reorderActivitiesList } from '../utils/itineraryReorder';

const SAMPLE_ACTIVITIES = [
  { id: 'a1', day: 1, title: 'Breakfast', sortOrder: 0 },
  { id: 'a2', day: 1, title: 'Beach Walk', sortOrder: 1 },
  { id: 'a3', day: 1, title: 'Sunset Dinner', sortOrder: 2 },
  { id: 'a4', day: 2, title: 'Boat Ride', sortOrder: 0 },
];

describe('reorderActivitiesList', () => {
  it('moves an activity before another activity on the same day', () => {
    const result = reorderActivitiesList(SAMPLE_ACTIVITIES, 'a3', 1, 'a1');

    expect(result.orderedIds).toEqual(['a3', 'a1', 'a2']);
    const day1 = result.activities.filter((item) => item.day === 1);
    expect(day1.map((item) => [item.id, item.sortOrder])).toEqual([
      ['a3', 0],
      ['a1', 1],
      ['a2', 2],
    ]);
  });

  it('moves an activity to another day and appends when targetActivityId is null', () => {
    const result = reorderActivitiesList(SAMPLE_ACTIVITIES, 'a2', 2, null);

    expect(result.orderedIds).toEqual(['a4', 'a2']);
    const moved = result.activities.find((item) => item.id === 'a2');
    expect(moved.day).toBe(2);
    expect(moved.sortOrder).toBe(1);
  });

  it('returns null for no-op or missing source activity', () => {
    expect(reorderActivitiesList(SAMPLE_ACTIVITIES, 'a1', 1, 'a1')).toBeNull();
    expect(reorderActivitiesList(SAMPLE_ACTIVITIES, '', 1, 'a2')).toBeNull();
    expect(reorderActivitiesList(SAMPLE_ACTIVITIES, 'missing', 1, 'a2')).toBeNull();
  });
});
