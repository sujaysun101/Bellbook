"""Grounded house-book answerer for Bellbook.

Answers strictly from the property's own house book sections, cites matched
sections, reports silence explicitly when the house book has no answer, and
always marks generated drafts as requiring staff approval before sending.
"""
from dataclasses import dataclass
import re

STOP_WORDS = {
    "a", "an", "the", "is", "are", "was", "were", "what", "when", "where",
    "who", "how", "can", "could", "do", "does", "did", "we", "i", "my",
    "our", "your", "for", "of", "to", "in", "on", "at", "with", "and", "or",
}


@dataclass(frozen=True)
class HouseBookSection:
    id: str
    title: str
    body: str
    updated_at: str = ""


def _tokenize(text):
    return {
        tok for tok in re.findall(r"[a-z0-9]+", text.lower())
        if len(tok) > 1 and tok not in STOP_WORDS
    }


def answer_from_house_book(question, sections, min_overlap=1):
    """Answer a guest question using only provided HouseBookSection entries."""
    q_tokens = _tokenize(question or "")
    if not q_tokens or not sections:
        return {
            "answer": None,
            "citations": [],
            "grounded": False,
            "silent": True,
            "requires_staff_approval": True,
            "reason": "house_book_silent",
        }

    scored = []
    for sec in sections:
        sec_tokens = _tokenize(f"{sec.title} {sec.body}")
        overlap = q_tokens & sec_tokens
        if len(overlap) >= min_overlap:
            scored.append((len(overlap), sec))

    if not scored:
        return {
            "answer": None,
            "citations": [],
            "grounded": False,
            "silent": True,
            "requires_staff_approval": True,
            "reason": "house_book_silent",
        }

    scored.sort(key=lambda pair: (-pair[0], pair[1].id))
    best_score = scored[0][0]
    matches = [sec for score, sec in scored if score == best_score]

    citations = [
        {"id": sec.id, "title": sec.title, "updated_at": sec.updated_at}
        for sec in matches
    ]
    answer_text = " ".join(f"{sec.title}: {sec.body}" for sec in matches)
    return {
        "answer": answer_text,
        "citations": citations,
        "grounded": True,
        "silent": False,
        "requires_staff_approval": True,
        "reason": "matched_house_book",
    }
