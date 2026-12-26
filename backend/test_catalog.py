"""Consistency checks for this mock catalog, not official transfer policies."""

import json
import unittest
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "public" / "Data"
COURSES = json.loads((DATA / "courses_with_course_descriptions.json").read_text(encoding="utf-8"))


class CatalogTests(unittest.TestCase):
    def test_catalog_and_summary_match(self):
        """Compare the two catalogs and check course identifiers and descriptions."""
        summary = json.loads((DATA / "CoursesData.json").read_text(encoding="utf-8"))
        self.assertEqual(len(COURSES), 200)
        self.assertEqual(len(summary), len(COURSES))
        self.assertEqual(len({(c["institution"], c["courseCode"]) for c in COURSES}), len(COURSES))
        for course, entry in zip(COURSES, summary):
            self.assertEqual(entry, {key: course[key] for key in entry})
            self.assertTrue(course["courseName"] and course["shortDescription"])
            self.assertNotIn("/", course["courseName"])  # Used in the bookmark URL.

    def test_filter_options(self):
        """Check that the catalog covers exactly the twelve filter options."""
        self.assertEqual({r for c in COURSES for r in c["requirementsSatisfied"]}, {
            "Communication A", "Communication B", "Ethnic", "World Language",
            "Literature", "Humanities", "Social Science", "Natural Science",
            "Biological Science", "Physical Science", "Basic Math and Stats", "Programming",
        })

    def test_requirement_combinations(self):
        """Check required and incompatible tag combinations for every course."""
        for course in COURSES:
            with self.subTest(course=course["courseName"]):
                tags = set(course["requirementsSatisfied"])
                self.assertTrue(tags)
                self.assertEqual(len(tags), len(course["requirementsSatisfied"]))
                self.assertFalse({"Communication A", "Communication B"} <= tags)
                if "Literature" in tags:
                    self.assertIn("Humanities", tags)
                if tags & {"Physical Science", "Biological Science"}:
                    self.assertIn("Natural Science", tags)
                    self.assertFalse(tags & {"Humanities", "Social Science", "Literature", "Ethnic", "World Language"})
