
"""Guest request SLA queue aging."""
from dataclasses import dataclass
@dataclass
class Request: guest:str; kind:str; opened_min:int; sla_min:int
def breached(requests, now_min): return [r for r in requests if now_min-r.opened_min>r.sla_min]
def queue_order(requests, now_min):
    return sorted(requests, key=lambda r: (r.sla_min-(now_min-r.opened_min)))
