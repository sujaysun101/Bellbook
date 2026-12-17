import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(__file__),"..","tools"))
from guest_triage import *
def test_sla_by_category():
    assert sla_minutes("maintenance")==15 and sla_minutes("concierge")==60 and sla_minutes("unknown")==60
def test_urgent_escalates_and_ranks_first():
    q=triage_queue([Request("a","housekeeping","extra towels",5),Request("b","maintenance","water leak in bathroom",2)])
    assert q[0]["id"]=="b" and q[0]["status"]=="escalate_now"
def test_at_risk_and_breached():
    assert status(Request("a","housekeeping","towels",24))=="at_risk"
    assert status(Request("a","housekeeping","towels",31))=="breached"
def test_breach_rate():
    assert breach_rate([Request("a","maintenance","tv",20),Request("b","concierge","taxi",5)])==0.5
    assert breach_rate([])==0.0
