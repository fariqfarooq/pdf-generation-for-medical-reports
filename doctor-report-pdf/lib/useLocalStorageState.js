"use client";

import { useEffect, useState } from "react";

export function useLocalStorageState(key, initialValue) {
    const [state, setState] = useState(initialValue);

    useEffect(() => {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return;
            setState(JSON.parse(raw));
        } catch {
            setState(initialValue);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    useEffect(() => {
        try {
            localStorage.setItem(key, JSON.stringify(state));
        } catch {
            // ignore
        }
    }, [key, state]);

    return [state, setState];
}
