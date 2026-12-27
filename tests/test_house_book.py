import unittest
import sys

sys.path.insert(0, "tools")
from house_book import HouseBookSection, answer_from_house_book


class TestHouseBook(unittest.TestCase):
    def setUp(self):
        self.sections = [
            HouseBookSection(
                id="check-in",
                title="Check-in and Check-out",
                body="Check-in is at 3:00 PM. Check-out is at 11:00 AM.",
                updated_at="2026-12-01",
            ),
            HouseBookSection(
                id="breakfast",
                title="Breakfast Hours",
                body="Continental breakfast is served daily from 7:30 AM to 10:00 AM.",
                updated_at="2026-12-01",
            ),
        ]

    def test_grounded_answer_includes_citation_and_approval_guard(self):
        result = answer_from_house_book("What time is breakfast?", self.sections)
        self.assertTrue(result["grounded"])
        self.assertFalse(result["silent"])
        self.assertTrue(result["requires_staff_approval"])
        self.assertIn("7:30 AM", result["answer"])
        self.assertEqual(result["citations"][0]["id"], "breakfast")
        self.assertEqual(result["citations"][0]["updated_at"], "2026-12-01")

    def test_silent_when_topic_not_in_house_book(self):
        result = answer_from_house_book("Can I get a helicopter shuttle?", self.sections)
        self.assertFalse(result["grounded"])
        self.assertTrue(result["silent"])
        self.assertIsNone(result["answer"])
        self.assertEqual(result["citations"], [])
        self.assertTrue(result["requires_staff_approval"])

    def test_silent_on_empty_question_or_sections(self):
        self.assertTrue(answer_from_house_book("", self.sections)["silent"])
        self.assertTrue(answer_from_house_book("breakfast", [])["silent"])


if __name__ == "__main__":
    unittest.main()
