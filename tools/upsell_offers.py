"""Guest upsell offer matcher."""
from dataclasses import dataclass, field

@dataclass
class Offer:
    name: str
    price: float
    tags: set = field(default_factory=set)
    min_nights: int = 1
    max_price: float = float("inf")

@dataclass
class Guest:
    name: str
    nights: int
    budget: float
    interests: set = field(default_factory=set)
    booked: set = field(default_factory=set)

def matches(offer, guest):
    if offer.name in guest.booked:
        return False
    if guest.nights < offer.min_nights:
        return False
    if offer.price > guest.budget or offer.price > offer.max_price:
        return False
    return bool(offer.tags & guest.interests) if offer.tags else True

def score(offer, guest):
    overlap = len(offer.tags & guest.interests)
    return overlap * 10 - offer.price / 100.0

def recommend(guest, offers, limit=3):
    matched = [o for o in offers if matches(o, guest)]
    matched.sort(key=lambda o: (-score(o, guest), o.name))
    return matched[:limit]
