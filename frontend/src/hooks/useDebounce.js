import { useEffect, useState } from 'react';

// returns 'value but only after it has stopped changing for 'delayMs'
export default function useDebounce(value, delayMs) {
    const [debounced, setDebounced] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delayMs);
        return () => clearTimeout(timer); // value changed again before the timer fired
    }, [value, delayMs]);

    return debounced;
}