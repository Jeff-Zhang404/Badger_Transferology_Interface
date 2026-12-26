import React, { useContext, useMemo } from 'react';
import { DataContext } from '../../DataContext';
import { makeKey } from './useSavedCourseIds';
import { Card, Button } from 'react-bootstrap';

export default function SavedCoursesPage() {
  const { courses, error: courseError, bookmarks } = useContext(DataContext);
  const { savedIds, unsaveId, busy, error, retry } = bookmarks;

  const savedCourses = useMemo(
    () => courses.filter((c) => savedIds.has(makeKey(c))),
    [courses, savedIds]
  );

  if (courseError) return <div role="alert">Could not load the course catalog.</div>;
  if (error) return <div role="alert">{error} <Button size="sm" onClick={retry}>Retry</Button></div>;
  if (!courses.length || (busy && !savedIds.size)) return <div role="status">Loading saved courses…</div>;
  if (savedCourses.length === 0) return <div>No saved courses yet.</div>;

  return (
    <div style={{ padding: 16 }}>
      <h1>Saved Courses</h1>
      {savedCourses.map((course, idx) => {
        const key = `${course.institution}-${course.courseCode}-${idx}`;
        return (
          <Card
            key={key}
            border="success"
            style={{ marginBottom: 12, position: 'relative' }}
          >
            <Card.Body>
              <div className="me-5 pe-4">
                <strong>{course.courseCode}</strong> {course.courseName}
              </div>
              <div>
                <strong>Equivalent:</strong> {course.equivalent}
              </div>
              <div>
                <strong>Fulfills:</strong>{' '}
                {course.requirementsSatisfied.join(', ')}
              </div>
              <div>
                <em>
                  {course.institution}, {course.city}, {course.stateAbbrev}
                </em>
              </div>
            </Card.Body>
            <Button
              variant="danger"
              size="sm"
              disabled={busy}
              onClick={() => {
                unsaveId(makeKey(course));
              }}
              style={{ position: 'absolute', top: 8, right: 8 }}
            >
              Unsave
            </Button>
          </Card>
        );
      })}
    </div>
  );
}
