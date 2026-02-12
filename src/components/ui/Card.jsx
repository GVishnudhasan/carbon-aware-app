import React from 'react';
import clsx from 'clsx';

export const Card = ({ children, className, title }) => {
    return (
        <div className={clsx("card", className)}>
            {title && <h3 className="card-title">{title}</h3>}
            {children}
        </div>
    );
};
