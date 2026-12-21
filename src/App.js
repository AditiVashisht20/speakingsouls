import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';

// The admin dashboard (and its Excel export library) loads only on /admin,
// keeping the public homepage bundle small.
const AdminPanel = lazy(() => import('./components/admin'));

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/admin"
          element={
            <Suspense fallback={null}>
              <AdminPanel />
            </Suspense>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
