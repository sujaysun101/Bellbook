"""Guest request triage: category SLA, priority score, escalation queue."""
from dataclasses import dataclass
SLA_MINUTES={"maintenance":15,"housekeeping":30,"food_beverage":45,"concierge":60,"other":60}
URGENT_WORDS={"leak","flood","no water","no power","locked out","smoke","gas","broken lock","no ac","no heat"}
@dataclass
class Request:
    id:str; category:str; text:str; age_minutes:float; vip:bool=False; repeat:bool=False
def sla_minutes(category): return SLA_MINUTES.get(category.lower(),60)
def priority(req):
    score=req.age_minutes/sla_minutes(req.category)
    low=req.text.lower()
    if any(w in low for w in URGENT_WORDS): score+=2.0
    if req.vip: score+=0.5
    if req.repeat: score+=0.75
    return round(score,3)
def status(req):
    ratio=req.age_minutes/sla_minutes(req.category)
    if any(w in req.text.lower() for w in URGENT_WORDS): return "escalate_now"
    if ratio>=1: return "breached"
    if ratio>=0.75: return "at_risk"
    return "on_track"
def triage_queue(requests):
    return sorted(({"id":r.id,"category":r.category,"sla_minutes":sla_minutes(r.category),
      "priority":priority(r),"status":status(r),
      "minutes_left":round(sla_minutes(r.category)-r.age_minutes,1)} for r in requests),
      key=lambda x:-x["priority"])
def breach_rate(requests):
    if not requests: return 0.0
    return round(sum(status(r) in ("breached","escalate_now") for r in requests)/len(requests),3)
