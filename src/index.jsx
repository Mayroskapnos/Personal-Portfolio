import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(document.getElementById('root'));
const preview = new URLSearchParams(window.location.search).get('preview') === 'desk';
const DeskPreview = React.lazy(() => import('./preview/DeskPreview'));

root.render(
  <React.StrictMode>
    {preview ? (
      <React.Suspense fallback={<a href="/">Open portfolio</a>}>
        <DeskPreview fallback={<App />} />
      </React.Suspense>
    ) : <App />}
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
