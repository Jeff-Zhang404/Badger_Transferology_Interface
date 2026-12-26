import { useState } from 'react';
import { Button, Overlay, Tooltip } from 'react-bootstrap';

const requirements = [
    'Communication A',
    'Communication B',
    'Ethnic',
    'World Language',
    'Literature',
    'Humanities',
    'Social Science',
    'Natural Science',
    'Biological Science',
    'Physical Science',
    'Basic Math and Stats',
    'Programming',
];

const tips = {
    'Communication A': 'If English is not your first language, check your DARS report and ask your advisor whether you need ESL 118.',
    'World Language': 'Language requirements vary by program. Check languages.wisc.edu/policy/ and ask your advisor how your coursework applies.',
    'Literature': 'In this demo, every Literature course also counts toward Humanities.',
    'Natural Science': 'In this demo, Biological Science and Physical Science courses also count toward Natural Science.',
};

export default function RequirementsBox(props) {
    const [selectedReqs, setSelectedReqs] = useState([]);
    const [matchType, setMatchType] = useState('all');

    const [tip, setTip] = useState(null);
    const [showError, setShowError] = useState(false);

    const toggleReq = (req) => {
        setShowError(false);
        setSelectedReqs(prev =>
            prev.includes(req)
                ? prev.filter(x => x !== req)
                : [...prev, req]
        );
    };

    const handleClear = () => {
        setShowError(false);
        setSelectedReqs([]);
        setMatchType('all');
        if (props.onClear) props.onClear();
    };

    const handleSearch = () => {
        if (selectedReqs.length === 0) {
            setShowError(true);
            return;
        }
        props.onSearch(selectedReqs, matchType);
    };


    return (
        <div style={{ maxWidth: 300 }}>
            <div
                style={{
                    fontSize: '1rem',
                    marginBottom: '4px',
                    fontWeight: 500,
                }}
            >
                Select at least one requirement
            </div>

            <fieldset
                style={{
                    border: '1px solid #ccc',
                    borderRadius: '12px',
                    padding: '12px',
                }}
            >
                {requirements.map(req => (
                    <div key={req} style={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
                        <label style={{ display: 'flex', alignItems: 'center', flex: 1, cursor: 'pointer', margin: 0, }}>
                            <input type="checkbox" checked={selectedReqs.includes(req)} onChange={() => toggleReq(req)} style={{ marginRight: 8, cursor: 'pointer' }} />
                            <span style={{ flex: 1 }}>{req}</span></label>
                        {tips[req] && (
                            <button
                                type="button"
                                className="requirement-info"
                                aria-label={`About ${req}`}
                                aria-describedby={tip?.req === req ? 'requirement-tip' : undefined}
                                onPointerEnter={e => {
                                    if (e.pointerType === 'mouse') setTip({ req, target: e.currentTarget });
                                }}
                                onPointerLeave={e => {
                                    if (e.pointerType === 'mouse') setTip(null);
                                }}
                                onFocus={e => setTip({ req, target: e.currentTarget })}
                                onClick={e => setTip({ req, target: e.currentTarget })}
                                onBlur={() => setTip(null)}
                            >
                                i
                            </button>
                        )}
                    </div>
                ))}
            </fieldset>

            <Overlay
                target={tip?.target}
                show={!!tip}
                placement="right"
                flip
                popperConfig={{
                    modifiers: [{ name: 'flip', options: { fallbackPlacements: ['top-end', 'bottom-end'] } }],
                }}
                transition={false}
                rootClose
                rootCloseEvent="mousedown"
                onHide={() => setTip(null)}
            >
                <Tooltip id="requirement-tip" className="requirement-tip">
                    {tips[tip?.req]}
                </Tooltip>
            </Overlay>
            {showError && <p className="text-danger small mb-0" role="alert">Select a requirement before searching.</p>}

            <div
                style={{
                    fontSize: '1rem',
                    marginBottom: '4px',
                    fontWeight: 500,
                }}
            >
                Requirements matching types
            </div>

            <fieldset style={{
                position: 'relative',
                border: '1px solid #ccc',
                borderRadius: '12px',
                padding: '20px 12px 12px'
            }}>
                {['all', 'any'].map(type => (
                    <div key={type} style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: type === 'all' ? '8px' : 0
                    }}>
                        <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                            <input
                                type="radio"
                                name="matchType"
                                checked={matchType === type}
                                onChange={() => setMatchType(type)}
                                style={{ width: 16, height: 16, marginRight: 8, cursor: 'pointer' }}
                            />
                            {type === 'all' ? 'Match all (AND)' : 'Match any (OR)'}
                        </label>

                    </div>
                ))}
            </fieldset>

            <div className="d-flex justify-content-between mt-3">
                <Button
                    variant="secondary"
                    size="lg"
                    className="flex-fill me-2"
                    onClick={handleClear}
                >
                    Clear
                </Button>

                <Button
                    variant="success"
                    size="lg"
                    className="flex-fill ms-2"
                    onClick={handleSearch}
                >
                    Search
                </Button>
            </div>

        </div>

    )
}