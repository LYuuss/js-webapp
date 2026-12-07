const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(endpoint, options = {}) {
    const response = await fetch(
        `${BASE_URL}${endpoint}`,
        options
    );

    if (!response.ok) {
        const error = await response.json().catch(() => null);

        throw new Error(
            error?.error || `HTTP error: ${response.status}`
        );
    }

    if (response.status === 204) {
        return;
    }

    return response.json();
}

function jsonOptions(method, data) {
    return {
        method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    };
}

async function getInfo() {
    return request('/info');
}

async function getCharacters() {
    return request('/characters');
}

async function getCharacter(sub) {
    return request(`/characters/${sub}`);
}

async function createCharacter(data) {
    return request(
        '/characters',
        jsonOptions('POST', data)
    );
}

async function replaceCharacter(sub, data) {
    return request(
        `/characters/${sub}`,
        jsonOptions('PUT', data)
    );
}

async function updateCharacter(sub, data) {
    return request(
        `/characters/${sub}`,
        jsonOptions('PATCH', data)
    );
}

async function deleteCharacter(sub) {
    return request(`/characters/${sub}`, {
        method: 'DELETE'
    });
}

async function uploadPicture(sub, file) {
    const form = new FormData();

    form.append('picture', file);

    return request(`/characters/${sub}`, {
        method: 'PATCH',
        body: form
    });
}

async function checkRules() {
    return request('/check_rules', {
        method: 'POST'
    });
}

async function fight(team1, team2) {
    return request(
        '/fight',
        jsonOptions('POST', {
            team_1_base_url: team1,
            team_2_base_url: team2
        })
    );
}

export {
    getInfo,
    getCharacters,
    getCharacter,
    createCharacter,
    replaceCharacter,
    updateCharacter,
    deleteCharacter,
    uploadPicture,
    checkRules,
    fight
};