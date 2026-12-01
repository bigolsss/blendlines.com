import type { TaskCard } from "@/types/task";

export type BoardColumnId = TaskCard["status_column"];

const DEFAULT_POSITION = 1000;
const POSITION_STEP = 500;

export function sortCardsByPosition(cards: TaskCard[]) {
  return [...cards].sort((a, b) => {
    if (a.position !== undefined && b.position !== undefined) {
      return a.position - b.position;
    }

    if (a.position !== undefined && b.position === undefined) return -1;
    if (a.position === undefined && b.position !== undefined) return 1;

    return (a.tag || "").localeCompare(b.tag || "") || a.content.localeCompare(b.content);
  });
}

export function getRootColumnCards(cards: TaskCard[], columnId: BoardColumnId) {
  return sortCardsByPosition(
    cards.filter((card) => card.status_column === columnId && !card.parentId)
  );
}

export function calculateInsertPosition(
  columnCards: Pick<TaskCard, "position">[],
  insertIndex: number
) {
  if (insertIndex === 0) {
    if (columnCards.length === 0) return DEFAULT_POSITION;
    return (columnCards[0].position || DEFAULT_POSITION) - POSITION_STEP;
  }

  if (insertIndex >= columnCards.length) {
    if (columnCards.length === 0) return DEFAULT_POSITION;
    return (
      (columnCards[columnCards.length - 1].position || DEFAULT_POSITION) +
      POSITION_STEP
    );
  }

  const prevPosition = columnCards[insertIndex - 1].position || DEFAULT_POSITION;
  const nextPosition = columnCards[insertIndex].position || DEFAULT_POSITION;

  return prevPosition + (nextPosition - prevPosition) / 2;
}

export function wouldCreateCircularSubtask(
  cards: Pick<TaskCard, "id" | "parentId">[],
  draggedCardId: string,
  targetCardId: string
) {
  let currentParent = targetCardId;

  while (currentParent) {
    if (currentParent === draggedCardId) return true;

    const parent = cards.find((card) => card.id === currentParent);
    if (!parent?.parentId) return false;

    currentParent = parent.parentId;
  }

  return false;
}

export function buildSubtaskDropUpdates(
  cards: Pick<TaskCard, "id" | "parentId" | "status_column">[],
  draggedCardId: string,
  targetCardId: string
): Partial<TaskCard> | null {
  if (draggedCardId === targetCardId) return null;

  const draggedCard = cards.find((card) => card.id === draggedCardId);
  const targetCard = cards.find((card) => card.id === targetCardId);

  if (!draggedCard || !targetCard) return null;
  if (targetCard.parentId) return null;
  if (draggedCard.parentId === targetCardId) return null;
  if (wouldCreateCircularSubtask(cards, draggedCardId, targetCardId)) return null;

  const updates: Partial<TaskCard> = { parentId: targetCardId };

  if (draggedCard.status_column !== targetCard.status_column) {
    updates.status_column = targetCard.status_column;
  }

  return updates;
}
