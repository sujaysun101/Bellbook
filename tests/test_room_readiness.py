import sys, unittest
sys.path.insert(0, "tools")
from room_readiness import ChecklistItem, readiness_score, is_ready, missing_items, blocking_items

ITEMS = [
    ChecklistItem("beds made", True, 3),
    ChecklistItem("bathroom stocked", True, 2),
    ChecklistItem("minibar checked", False, 1),
    ChecklistItem("hvac tested", False, 3),
]

class T(unittest.TestCase):
    def test_score(self):
        self.assertEqual(readiness_score(ITEMS), 56)
        self.assertEqual(readiness_score([]), 0)
    def test_ready(self):
        self.assertFalse(is_ready(ITEMS))
        self.assertTrue(is_ready([ChecklistItem("a", True)], 100))
    def test_missing(self):
        self.assertEqual(missing_items(ITEMS), ["minibar checked", "hvac tested"])
        self.assertEqual(blocking_items(ITEMS), ["hvac tested"])

if __name__ == "__main__":
    unittest.main()
