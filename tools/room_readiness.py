"""Room readiness checklist scorer."""
from dataclasses import dataclass

@dataclass
class ChecklistItem:
    name: str
    done: bool
    weight: int = 1

def readiness_score(items):
    """Weighted percent ready, 0-100."""
    total = sum(i.weight for i in items)
    if total <= 0:
        return 0
    done = sum(i.weight for i in items if i.done)
    return round(100 * done / total)

def is_ready(items, threshold=90):
    return readiness_score(items) >= threshold

def missing_items(items):
    return [i.name for i in items if not i.done]

def blocking_items(items):
    """Undone items weighted 3+ block check-in."""
    return [i.name for i in items if not i.done and i.weight >= 3]
