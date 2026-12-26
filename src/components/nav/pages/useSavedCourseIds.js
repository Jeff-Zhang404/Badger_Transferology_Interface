import { useState, useEffect, useCallback } from 'react';
import { apiMode, changeKey, loadIds, updateId } from './bookmarkStore';

export const makeKey = (course) => `${course.institution}: ${course.courseCode} ${course.courseName}`;

export function useSavedCourseIds() {
    const [savedIds, setSavedIds] = useState(new Set());
    const [busy, setBusy] = useState(true);
    const [error, setError] = useState(null);
    const [revision, setRevision] = useState(0);

    const refresh = useCallback(() => {
        setBusy(true);
        setError(null);
        setRevision(value => value + 1);
    }, []);

    useEffect(() => {
        function onStorage(event) {
            if (event.key === changeKey || event.key === null) refresh();
        }
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, [refresh]);

    useEffect(() => {
        // Ignore a slow response if another tab has already triggered a newer read.
        let current = true;
        loadIds()
            .then(ids => {
                if (current) setSavedIds(new Set(ids));
            })
            .catch(() => {
                if (current) setError(apiMode
                    ? 'Could not load bookmarks. Check the local API and browser storage.'
                    : 'Could not read browser bookmarks.');
            })
            .finally(() => {
                if (current) setBusy(false);
            });
        return () => { current = false; };
    }, [revision]);

    async function change(id, save) {
        setBusy(true);
        try {
            await updateId(id, save);
            refresh();
        } catch {
            setError('Could not confirm the change. Retry to reload bookmarks.');
            setBusy(false);
        }
    }

    return {
        savedIds, busy, error, retry: refresh,
        saveId: id => change(id, true),
        unsaveId: id => change(id, false),
        isSaved: id => savedIds.has(id),
    };
}
