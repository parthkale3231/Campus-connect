const BASE_URL = 'http://localhost:5000/api';

const api = {
    get: async (endpoint) => {
        try {
            const response = await fetch(`${BASE_URL}${endpoint}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include', // Important for cookies
            });
            if (!response.ok) throw new Error(`Error: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('API GET Error:', error);
            throw error;
        }
    },
    post: async (endpoint, data) => {
        try {
            const isFormData = data instanceof FormData;
            const headers = isFormData ? {} : { 'Content-Type': 'application/json' };
            const body = isFormData ? data : JSON.stringify(data);

            const response = await fetch(`${BASE_URL}${endpoint}`, {
                method: 'POST',
                headers,
                body,
                credentials: 'include',
            });
            // We return response even if not OK, to handle specific error messages
            const json = await response.json();
            if (!response.ok) {
                const error = new Error(json.message || `Error: ${response.status}`);
                error.data = json;
                throw error;
            }
            return json;
        } catch (error) {
            console.error('API POST Error:', error);
            throw error;
        }
    },
    put: async (endpoint, data) => {
        try {
            const isFormData = data instanceof FormData;
            const headers = isFormData ? {} : { 'Content-Type': 'application/json' };
            const body = isFormData ? data : JSON.stringify(data);

            const response = await fetch(`${BASE_URL}${endpoint}`, {
                method: 'PUT',
                headers,
                body,
                credentials: 'include',
            });
            const json = await response.json();
            if (!response.ok) {
                const error = new Error(json.message || `Error: ${response.status}`);
                error.data = json;
                throw error;
            }
            return json;
        } catch (error) {
            console.error('API PUT Error:', error);
            throw error;
        }
    },
    delete: async (endpoint) => {
        try {
            const response = await fetch(`${BASE_URL}${endpoint}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
            });
            if (!response.ok) throw new Error(`Error: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('API DELETE Error:', error);
            throw error;
        }
    }
};

export default api;
