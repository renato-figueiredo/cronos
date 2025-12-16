export const sanitizeResponse = (data: any): any => {
    // console.log('Sanitizing:', JSON.stringify(data, null, 2)); // Debug log
    if (Array.isArray(data)) {
        return data.map(item => sanitizeResponse(item));
    }

    if (data !== null && typeof data === 'object') {
        if (data instanceof Date) {
            return data;
        }

        const sanitized: any = {};
        for (const key in data) {
            // Skip null values
            if (data[key] === null) continue;

            // Skip specific internal fields if needed (example list)
            // For now, we keep most fields but removing nulls is a big step for "cleanliness"
            // The user specifically mentioned "exposure", so maybe userId is a concern for them.
            // We can optionally filter userId if we want, but let's start with nulls and see.
            // if (key === 'userId') continue; 

            sanitized[key] = sanitizeResponse(data[key]);
        }
        return sanitized;
    }

    return data;
};

export const sanitizeTask = (task: any) => {
    const sanitized = sanitizeResponse(task);
    // Remove redundant fields for the frontend if desired
    // delete sanitized.userId; // Frontend might need this for logic, let's be careful.
    // delete sanitized.createdAt;
    // delete sanitized.updatedAt;
    return sanitized;
};
