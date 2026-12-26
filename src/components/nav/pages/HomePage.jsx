import React, { useState, useMemo, useContext } from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import RequirementBox from './RequirementBox';
import { DataContext } from '../../DataContext';
import { makeKey } from './useSavedCourseIds';

export default function HomePage() {

    const { courses, bookmarks, error: catalogError } = useContext(DataContext);
    const { saveId, isSaved, busy, error, retry } = bookmarks;
    const [requirements, setRequirements] = useState([]);

    const hasSearched = requirements.length > 0;
    const [matchType, setMatchType] = useState('all'); //initial matching type

    const [selectedSchoolIdx, setSelectedSchoolIdx] = useState(null); //first round search; returns school
    const [selectedBreadthIdx, setSelectedBreadthIdx] = useState(null); //second round search for 'OR' requirement; returns fulfilled breadth

    const [expandedCourses, setExpandedCourses] = useState({}); //third round search for 'OR'; second round search for 'AND'

    // Keep the last submitted selection until Search or Clear is pressed.
    const handleSearch = (selected, mode) => {
        setRequirements(selected);
        setMatchType(mode);
        setSelectedSchoolIdx(null);
        setSelectedBreadthIdx(null);
        setExpandedCourses({});
    };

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

    //Expand course details
    const toggleExpand = (idx) => {
        setExpandedCourses(prev => ({
            ...prev,
            [idx]: !prev[idx]
        }));
    };


    return (
        <div>
            <Container fluid className="mt-4">
                <Row>
                    {/* Requirement box part */}
                    <Col md={4} style={{ marginTop: '-20px' }}>
                        <RequirementBox onSearch={handleSearch} onClear={() => handleSearch([], 'all')} />
                    </Col>

                    {/* result part */}
                    <Col md={8} className="mt-3 mt-md-0">
                        <div style={{
                            backgroundColor: '#f5f5f5',
                            border: '1px solid #e0e0e0',
                            borderRadius: '8px',
                            padding: '24px',
                            minHeight: '500px',
                            color: '#666',
                            fontSize: '1rem',
                            lineHeight: 1.6,
                        }}>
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

                            {/* First round of search; returns a list of schools */}
                            {hasSearched && groupedBySchool.length > 0 && selectedSchoolIdx === null && (
                                groupedBySchool.map((school, idx) => (
                                    <Card key={idx} onClick={() => setSelectedSchoolIdx(idx)} border="success" style={{ marginBottom: 12, cursor: 'pointer' }}>
                                        <Card.Body>
                                            <Card.Title>{school.institution}</Card.Title>
                                            <Card.Subtitle className="mb-2 text-muted">
                                                {school.city}, {school.stateAbbrev}
                                            </Card.Subtitle>
                                            <Card.Text>
                                                {school.courses.length} matching course{school.courses.length === 1 ? '' : 's'}
                                                {' · '}{school.requirementsSatisfied.join(', ')}
                                            </Card.Text>
                                        </Card.Body>
                                    </Card>
                                ))

                            )
                            }

                            {/* Second round of search for 'AND'; returns a list of courses */}
                            {hasSearched && selectedSchoolIdx !== null && matchType === 'all' && (
                                <div>
                                    <Button
                                        variant="outline-secondary"
                                        size="sm"
                                        onClick={() => { setSelectedSchoolIdx(null); setExpandedCourses({}) }}
                                        className="mb-3"
                                    >
                                        ← Back to schools
                                    </Button>

                                    <p>
                                        {groupedBySchool[selectedSchoolIdx].institution}
                                        {' '}— matched{' '}
                                        {groupedBySchool[selectedSchoolIdx].requirementsSatisfied.length}{' '}
                                        requirement{groupedBySchool[selectedSchoolIdx].requirementsSatisfied.length > 1 ? 's' : ''}
                                    </p>

                                    {groupedBySchool[selectedSchoolIdx].courses.map((course, idx) => (
                                        <Card key={idx} border="success" style={{ marginBottom: 12 }}>
                                            <Button variant="success" size="sm" className="position-absolute top-0 end-0 m-2"
                                                disabled={busy || !!error || isSaved(makeKey(course))}
                                                onClick={() => saveId(makeKey(course))}>Save</Button>
                                            {isSaved(makeKey(course)) && (
                                                <span style={{ marginLeft: 6, fontSize: 12 }}>✓ Saved</span>
                                            )}
                                            <Card.Body>
                                                <div className="me-5 pe-3"><strong>{course.courseCode}</strong> {course.courseName}</div>
                                                <div><strong>Equivalent:</strong> {course.equivalent}</div>
                                                <div>
                                                    <strong>Fulfills:</strong> {course.requirementsSatisfied.join(', ')}
                                                </div>


                                            </Card.Body>
                                            <Button variant='secondary' size="sm" onClick={() => toggleExpand(idx)}>{expandedCourses[idx] ? 'Hide Details' : 'View Details'}</Button>

                                            {expandedCourses[idx] && (
                                                <Card.Footer>
                                                    <p><strong>Requirement(s) Satisfied:</strong> {course.requirementsSatisfied.join(', ')}<br />
                                                        <strong>Link:</strong>{' '}<a href={course.link} target="_blank" rel="noopener noreferrer">{course.link}</a><br />
                                                        <strong>Description:</strong> {course.shortDescription}<br />
                                                        <strong>Credits:</strong> {course.credits}</p>
                                                </Card.Footer>
                                            )}

                                        </Card>
                                    ))}

                                </div>
                            )
                            }

                            {/* Second round search for 'OR'; returns a list of breadth requirements */}
                            {hasSearched && selectedSchoolIdx !== null && matchType !== 'all' && selectedBreadthIdx === null && (
                                <div>
                                    <Button
                                        variant="outline-secondary"
                                        size="sm"
                                        onClick={() => setSelectedSchoolIdx(null)}
                                        className="mb-3"
                                    >
                                        ← Back to schools
                                    </Button>

                                    <p>
                                        {groupedBySchool[selectedSchoolIdx].institution}
                                    </p>

                                    {groupedBySchool[selectedSchoolIdx].requirementsSatisfied.map((req, idx) => (
                                        <Card key={idx} onClick={() => { setSelectedBreadthIdx(idx); setExpandedCourses({}); }} border="success" style={{ marginBottom: 12, cursor: 'pointer' }}>
                                            <Card.Body>
                                                {req}:
                                            </Card.Body>
                                        </Card>
                                    ))}


                                </div>
                            )}

                            {/* Third round search for 'OR'; returns a list of courses  */}
                            {hasSearched && selectedSchoolIdx !== null && matchType !== 'all' && selectedBreadthIdx !== null && (
                                (() => {
                                    const school = groupedBySchool[selectedSchoolIdx];
                                    const breadth = school.requirementsSatisfied[selectedBreadthIdx];
                                    const coursesInBreadth = school.courses.filter(c => c.requirementsSatisfied.includes(breadth));

                                    return (
                                        <div>
                                            <Button variant='outline-secondary' size='sm' onClick={() => { setSelectedBreadthIdx(null); setExpandedCourses({}) }} className="mb-3">
                                                ← Back to breadth
                                            </Button>

                                            <p>{school.institution} - {breadth} ({coursesInBreadth.length}{' '}
                                                course{coursesInBreadth.length > 1 ? 's' : ''})
                                            </p>

                                            {coursesInBreadth.map((course, idx) => (
                                                <Card key={idx} border='success' style={{ marginBottom: 12 }}>
                                                    <Card.Body>
                                                        <Button variant="success" size="sm" className="position-absolute top-0 end-0 m-2"
                                                            disabled={busy || !!error || isSaved(makeKey(course))}
                                                            onClick={() => saveId(makeKey(course))}>Save</Button>
                                                        {isSaved(makeKey(course)) && (
                                                            <span style={{ marginLeft: 6, fontSize: 12 }}>✓ Saved</span>
                                                        )}
                                                        <div className="me-5 pe-3"><strong>{course.courseCode}</strong> {course.courseName}</div>
                                                        <div><strong>Equivalent:</strong> {course.equivalent}</div>
                                                        <div>
                                                            <strong>Fulfills:</strong>{' '}
                                                            {course.requirementsSatisfied.join(', ')}
                                                        </div>
                                                    </Card.Body>
                                                    <Button variant='secondary' size="sm" onClick={() => toggleExpand(idx)}>{expandedCourses[idx] ? 'Hide Details' : 'View Details'}</Button>
                                                    {expandedCourses[idx] && (
                                                        <Card.Footer>
                                                            <p><strong>Requirement(s) Satisfied:</strong> {course.requirementsSatisfied.join(', ')}<br />
                                                                <strong>Link:</strong>{' '}<a href={course.link} target="_blank" rel="noopener noreferrer">{course.link}</a><br />
                                                                <strong>Description:</strong> {course.shortDescription}<br />
                                                                <strong>Credits:</strong> {course.credits}</p>
                                                        </Card.Footer>
                                                    )}
                                                </Card>
                                            ))}

                                        </div>
                                    );
                                })()
                            )}

                        </div>
                    </Col>

                </Row>
            </Container>


        </div>

    )
}
