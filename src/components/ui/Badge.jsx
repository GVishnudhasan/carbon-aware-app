import React from 'react';
import clsx from 'clsx';

export const Badge = ({ level }) => {
    const labels = {
        clean: 'ECO-FRIENDLY',
        moderate: 'BALANCED',
        dirty: 'CARBON INTENSIVE'
    };

    return (
        <span className={clsx("badge", level)}>
            {labels[level] || level}
        </span>
    );
};
