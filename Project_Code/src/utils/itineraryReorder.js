/**
 * Computes the updated activities list and target-day ordered IDs when
 * dragging/moving an activity onto a target day (and optionally before a target item).
 * Returns null if the move is a no-op.
 */
export function reorderActivitiesList(
  activities,
  sourceId,
  targetDayNumber,
  targetActivityId = null
) {
  if (!sourceId || sourceId === targetActivityId) return null;

  const draggedItem = activities.find((item) => item.id === sourceId);
  if (!draggedItem) return null;

  const remaining = activities.filter((item) => item.id !== sourceId);
  const updatedItem = { ...draggedItem, day: targetDayNumber };

  const targetDayItems = remaining.filter((item) => item.day === targetDayNumber);
  const insertIndex = targetActivityId
    ? targetDayItems.findIndex((item) => item.id === targetActivityId)
    : targetDayItems.length;

  const nextTargetDayItems = [...targetDayItems];
  if (insertIndex >= 0) {
    nextTargetDayItems.splice(insertIndex, 0, updatedItem);
  } else {
    nextTargetDayItems.push(updatedItem);
  }

  const otherDayItems = remaining.filter((item) => item.day !== targetDayNumber);
  const reordered = [
    ...otherDayItems,
    ...nextTargetDayItems.map((item, idx) => ({ ...item, sortOrder: idx })),
  ];

  return {
    activities: reordered,
    orderedIds: nextTargetDayItems.map((item) => item.id),
  };
}
