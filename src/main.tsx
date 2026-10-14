import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from './App';
import { bootstrap, defaultBootstrapDeps } from './bootstrap';
import { ShellErrorBoundary } from './components/ShellErrorBoundary';

void bootstrap(
    defaultBootstrapDeps(root =>
        createRoot(root).render(
            <StrictMode>
                <ShellErrorBoundary>
                    <App />
                </ShellErrorBoundary>
            </StrictMode>
        )
    )
);
