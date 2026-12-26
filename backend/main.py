"""Local bookmark API for the Badger Transferology demo."""

import json
import sqlite3
from contextlib import closing
from pathlib import Path
from typing import Annotated

from fastapi import FastAPI, Header, HTTPException
from pydantic import UUID4

HERE = Path(__file__).resolve().parent
CATALOG = HERE.parent / "public" / "Data" / "courses_with_course_descriptions.json"
BrowserId = Annotated[UUID4, Header(alias="X-Browser-Id")]


def create_app(db_path: Path = HERE / "bookmarks.sqlite3") -> FastAPI:
    app = FastAPI(title="Badger Course Bookmarks")

    # Match makeKey() in React so both modes use the same course identifiers.
    courses = json.loads(CATALOG.read_text(encoding="utf-8"))
    course_ids = {
        f"{c['institution']}: {c['courseCode']} {c['courseName']}" for c in courses
    }

    with closing(sqlite3.connect(db_path)) as db:
        db.execute("""
            CREATE TABLE IF NOT EXISTS bookmarks (
                browser_id TEXT NOT NULL,
                course_id TEXT NOT NULL,
                PRIMARY KEY (browser_id, course_id)
            )
        """)

    @app.get("/api/bookmarks")
    def list_bookmarks(browser_id: BrowserId) -> list[str]:
        with closing(sqlite3.connect(db_path)) as db:
            rows = db.execute(
                "SELECT course_id FROM bookmarks WHERE browser_id = ? ORDER BY course_id",
                (str(browser_id),),
            )
            return [row[0] for row in rows]

    @app.put("/api/bookmarks/{course_id}", status_code=204)
    def save_bookmark(course_id: str, browser_id: BrowserId):
        if course_id not in course_ids:
            raise HTTPException(status_code=404, detail="Unknown course")

        with closing(sqlite3.connect(db_path)) as db:
            db.execute(
                """INSERT INTO bookmarks (browser_id, course_id) VALUES (?, ?)
                   ON CONFLICT (browser_id, course_id) DO NOTHING""",
                (str(browser_id), course_id),
            )
            db.commit()

    @app.delete("/api/bookmarks/{course_id}", status_code=204)
    def remove_bookmark(course_id: str, browser_id: BrowserId):
        with closing(sqlite3.connect(db_path)) as db:
            db.execute(
                "DELETE FROM bookmarks WHERE browser_id = ? AND course_id = ?",
                (str(browser_id), course_id),
            )
            db.commit()

    return app
