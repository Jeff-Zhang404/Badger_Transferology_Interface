export const apiMode = import.meta.env.MODE === 'api';
const savedKey = 'savedCoursesIds';
const browserKey = 'badgerBrowserId';
export const changeKey = apiMode ? 'badgerBookmarksChanged' : savedKey;

async function request(method, id) {
    let browserId = localStorage.getItem(browserKey);
    if (!browserId) {
        browserId = crypto.randomUUID();
        localStorage.setItem(browserKey, browserId);
    }

    const url = id ? `/api/bookmarks/${encodeURIComponent(id)}` : '/api/bookmarks';
    const response = await fetch(url, {
        method,
        headers: { 'X-Browser-Id': browserId },
        signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Bookmark API returned ${response.status}`);
    return response;
}

export async function loadIds() {
    if (apiMode) {
        const response = await request('GET');
        return response.json();
    }
    return JSON.parse(localStorage.getItem(savedKey) ?? '[]');
}

export async function updateId(id, save) {
    if (apiMode) {
        await request(save ? 'PUT' : 'DELETE', id);
        // Notify other tabs without caching a second copy of the bookmarks.
        localStorage.setItem(changeKey, crypto.randomUUID());
        return;
    }

    const ids = new Set(await loadIds());
    if (save) ids.add(id);
    else ids.delete(id);
    localStorage.setItem(savedKey, JSON.stringify([...ids]));
}
