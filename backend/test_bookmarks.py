import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from uuid import uuid4

from fastapi.testclient import TestClient

from backend.main import create_app

URL = "/api/bookmarks"
COURSE = "Madison Area Technical College: ENGL 103 Composition I"
ITEM = f"{URL}/{COURSE}"


class BookmarkTests(unittest.TestCase):
    def setUp(self):
        """Give each test a fresh database, API client, and browser ID."""
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.db = Path(directory.name) / "test.sqlite3"
        self.client = TestClient(create_app(self.db))
        self.addCleanup(self.client.close)
        self.headers = {"X-Browser-Id": str(uuid4())}

    def test_save_and_remove_are_idempotent(self):
        """Check that repeating a save or removal leaves the same final state."""
        self.assertEqual(self.client.get(URL, headers=self.headers).json(), [])
        for _ in range(2):
            self.assertEqual(self.client.put(ITEM, headers=self.headers).status_code, 204)
        self.assertEqual(self.client.get(URL, headers=self.headers).json(), [COURSE])
        for _ in range(2):
            self.assertEqual(self.client.delete(ITEM, headers=self.headers).status_code, 204)
        self.assertEqual(self.client.get(URL, headers=self.headers).json(), [])

    def test_two_browsers_can_save_the_same_course_independently(self):
        """Check that each browser reads and removes only its own bookmarks."""
        other = {"X-Browser-Id": str(uuid4())}
        self.client.put(ITEM, headers=self.headers)
        self.assertEqual(self.client.get(URL, headers=other).json(), [])
        self.client.put(ITEM, headers=other)
        self.client.delete(ITEM, headers=self.headers)
        self.assertEqual(self.client.get(URL, headers=other).json(), [COURSE])
        self.assertEqual(self.client.get(URL, headers=self.headers).json(), [])

    def test_bookmarks_survive_restart(self):
        """Reopen the same database and verify that the saved course is still there."""
        self.client.put(ITEM, headers=self.headers)
        with TestClient(create_app(self.db)) as restarted:
            self.assertEqual(restarted.get(URL, headers=self.headers).json(), [COURSE])

    def test_unknown_course_is_rejected(self):
        """Check that an unknown course returns 404 and leaves the list unchanged."""
        response = self.client.put(f"{URL}/unknown", headers=self.headers)
        self.assertEqual(response.status_code, 404)
        self.assertEqual(self.client.get(URL, headers=self.headers).json(), [])

    def test_missing_or_invalid_browser_id(self):
        """Check that missing or malformed browser IDs return 422."""
        self.assertEqual(self.client.get(URL).status_code, 422)
        invalid = {"X-Browser-Id": "invalid"}
        self.assertEqual(self.client.put(ITEM, headers=invalid).status_code, 422)
