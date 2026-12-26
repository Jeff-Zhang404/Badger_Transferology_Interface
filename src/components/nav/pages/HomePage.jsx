import { useState, useMemo, useContext, useRef } from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import RequirementBox from './RequirementBox';
import PaginatedResults from './PaginatedResults';
import { DataContext } from '../../DataContext';
import { makeKey } from './useSavedCourseIds';

function CourseCard({ course }) {
    const { bookmarks } = useContext(DataContext);
    const { saveId, isSaved, busy, error } = bookmarks;
    const [expanded, setExpanded] = useState(false);
    const id = makeKey(course);
    const saved = isSaved(id);

    return (
        <Card border="success" style={{ marginBottom: 12 }}>
            <Card.Body>
                <Button variant="success" size="sm" className="float-end ms-2"
                    disabled={busy || !!error || saved} onClick={() => saveId(id)}>
                    {saved ? '✓ Saved' : 'Save'}
                </Button>
                <div><strong>{course.courseCode}</strong> {course.courseName}</div>
                <div><strong>Equivalent:</strong> {course.equivalent}</div>
                <div><strong>Fulfills:</strong> {course.requirementsSatisfied.join(', ')}</div>
            </Card.Body>
            <Button variant="secondary" size="sm" aria-expanded={expanded}
                onClick={() => setExpanded(!expanded)}>
                {expanded ? 'Hide Details' : 'View Details'}
            </Button>
            {expanded && (
                <Card.Footer>
                    <strong>Link:</strong>{' '}
                    <a href={course.link} target="_blank" rel="noopener noreferrer">{course.link}</a><br />
                    <strong>Description:</strong> {course.shortDescription}<br />
                    <strong>Credits:</strong> {course.credits}
                </Card.Footer>
            )}
        </Card>
    );
}

export default function HomePage() {
    const { courses, bookmarks, error: catalogError } = useContext(DataContext);
    const { error, retry } = bookmarks;
    const [requirements, setRequirements] = useState([]);
    const [matchType, setMatchType] = useState('all');
    const [school, setSchool] = useState(null);
    const [breadth, setBreadth] = useState(null);
    const hasSearched = requirements.length > 0;
    const results = useRef(null);

    // Keep the parent page when returning from a school or requirement.
    const [schoolPage, setSchoolPage] = useState(1);
    const [breadthPage, setBreadthPage] = useState(1);
    const [coursePage, setCoursePage] = useState(1);

    function focusResults() {
        const panel = results.current;
        panel.focus({ preventScroll: true });
        const top = panel.getBoundingClientRect().top;
        if (top < 0 || top > window.innerHeight / 2) {
            panel.scrollIntoView({ block: 'start' });
        }
    }

    function handleSearch(selected, mode) {
        setRequirements(selected);
        setMatchType(mode);
        setSchool(null);
        setBreadth(null);
        setSchoolPage(1);
        setBreadthPage(1);
        setCoursePage(1);
        if (selected.length) focusResults();
    }

    const groupedBySchool = useMemo(() => {
        if (!requirements.length) return [];
        const groups = new Map();
        for (const course of courses) {
            const matches = req => course.requirementsSatisfied.includes(req);
            const match = matchType === 'all' ? requirements.every(matches) : requirements.some(matches);
            if (!match) continue;

            const { institution, city, stateAbbrev } = course;
            if (!groups.has(institution)) {
                groups.set(institution, { institution, city, stateAbbrev, courses: [] });
            }
            groups.get(institution).courses.push(course);
        }

        // Only group by requested tags. Individual cards still show every tag.
        return Array.from(groups.values(), school => ({
            ...school,
            requirementsSatisfied: requirements.filter(req =>
                school.courses.some(course => course.requirementsSatisfied.includes(req))
            ),
        }));
    }, [courses, requirements, matchType]);

    const showBreadths = school && matchType === 'any' && !breadth;
    const matchingCourses = breadth
        ? school.courses.filter(course => course.requirementsSatisfied.includes(breadth))
        : school?.courses;

    function changePage(number) {
        if (!school) setSchoolPage(number);
        else if (showBreadths) setBreadthPage(number);
        else setCoursePage(number);
        focusResults();
    }

    function goBack() {
        if (breadth) setBreadth(null);
        else setSchool(null);
        focusResults();
    }

    return (
        <Container fluid className="mt-4">
            <Row>
                <Col md={4} style={{ marginTop: '-20px' }}>
                    <RequirementBox onSearch={handleSearch} onClear={() => handleSearch([], 'all')} />
                </Col>
                <Col md={8} className="mt-3 mt-md-0">
                    <section ref={results} className="search-results" tabIndex={-1} aria-label="Search results">
                        {error && <div role="alert">{error} <Button size="sm" onClick={retry}>Retry</Button></div>}
                        {catalogError && <p role="alert">Could not load the course catalog.</p>}
                        {!catalogError && !courses.length && <p role="status">Loading courses...</p>}
                        {!hasSearched && courses.length > 0 && (
                            <>
                                <p>Explore {courses.length} mock transfer courses by UW-Madison requirement.</p>
                                <p>Hover over or tap a circled i for tips.</p>
                                <p>Save courses to revisit them later.</p>
                            </>
                        )}

                        {hasSearched && courses.length > 0 && groupedBySchool.length === 0 && (
                            <p role="status">No matching courses. Try fewer requirements or Match any (OR).</p>
                        )}

                        {!school && groupedBySchool.length > 0 && (
                            <PaginatedResults items={groupedBySchool} label="schools"
                                page={schoolPage} onPageChange={changePage}>
                                {item => (
                                    <Card key={item.institution} border="success" style={{ marginBottom: 12 }}>
                                        <Card.Body>
                                            <Card.Title>
                                                <button type="button" className="result-link stretched-link"
                                                    onClick={() => {
                                                        setSchool(item);
                                                        setBreadthPage(1);
                                                        setCoursePage(1);
                                                        focusResults();
                                                    }}>
                                                    {item.institution}
                                                </button>
                                            </Card.Title>
                                            <Card.Subtitle className="mb-2 text-muted">
                                                {item.city}, {item.stateAbbrev}
                                            </Card.Subtitle>
                                            <Card.Text>
                                                {item.courses.length} matching course{item.courses.length === 1 ? '' : 's'}
                                                {' · '}{item.requirementsSatisfied.join(', ')}
                                            </Card.Text>
                                        </Card.Body>
                                    </Card>
                                )}
                            </PaginatedResults>
                        )}

                        {school && (
                            <>
                                <Button variant="outline-secondary" size="sm" onClick={goBack} className="mb-3">
                                    ← Back to {breadth ? 'breadth' : 'schools'}
                                </Button>
                                <p>
                                    {school.institution}
                                    {breadth && ` · ${breadth}`}
                                    {!showBreadths && ` · ${matchingCourses.length} course${matchingCourses.length === 1 ? '' : 's'}`}
                                </p>
                            </>
                        )}

                        {showBreadths && (
                            <PaginatedResults items={school.requirementsSatisfied} label="requirements"
                                page={breadthPage} onPageChange={changePage}>
                                {req => (
                                    <Card key={req} border="success" style={{ marginBottom: 12 }}>
                                        <Card.Body>
                                            <button type="button" className="result-link stretched-link"
                                                onClick={() => {
                                                    setBreadth(req);
                                                    setCoursePage(1);
                                                    focusResults();
                                                }}>
                                                {req}
                                            </button>
                                        </Card.Body>
                                    </Card>
                                )}
                            </PaginatedResults>
                        )}

                        {school && !showBreadths && (
                            <PaginatedResults items={matchingCourses} label="courses"
                                page={coursePage} onPageChange={changePage}>
                                {course => <CourseCard key={makeKey(course)} course={course} />}
                            </PaginatedResults>
                        )}
                    </section>
                </Col>
            </Row>
        </Container>
    );
}
