
import unittest,sys; sys.path.insert(0,"tools")
from sla_queue import Request, breached, queue_order
R=[Request("a","towels",0,30),Request("b","checkout",10,120)]
class T(unittest.TestCase):
 def test_breached(self): self.assertEqual([r.guest for r in breached(R,60)],["a"])
 def test_order(self): self.assertEqual([r.guest for r in queue_order(R,60)],["a","b"])
if __name__=="__main__": unittest.main()
