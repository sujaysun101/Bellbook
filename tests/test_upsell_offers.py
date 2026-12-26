import sys; sys.path.insert(0, "tools")
from upsell_offers import Offer, Guest, matches, recommend

OFFERS = [Offer("spa day", 80, {"wellness"}, min_nights=2),
          Offer("late checkout", 25, {"convenience"}),
          Offer("wine tour", 120, {"food", "tour"}),
          Offer("spa day deluxe", 300, {"wellness"})]
G = Guest("Ana", nights=3, budget=150, interests={"wellness", "food"}, booked=set())

def test_matches_rules():
    assert matches(OFFERS[0], G) is True
    assert matches(OFFERS[1], G) is False
    assert matches(OFFERS[3], G) is False

def test_booked_excluded():
    g2 = Guest("Ben", nights=3, budget=500, interests={"wellness"}, booked={"spa day"})
    assert matches(OFFERS[0], g2) is False

def test_min_nights():
    g3 = Guest("Cy", nights=1, budget=500, interests={"wellness"})
    assert matches(OFFERS[0], g3) is False

def test_recommend_order_and_limit():
    names = [o.name for o in recommend(G, OFFERS, limit=2)]
    assert names == ["spa day", "wine tour"]
