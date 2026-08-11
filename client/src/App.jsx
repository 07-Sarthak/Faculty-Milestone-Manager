import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import PartAForm from './pages/forms/PartAForm';
import PartBForm from './pages/forms/PartBForm';
import PartCForm from './pages/forms/PartCForm';
import PartDForm from './pages/forms/PartDForm';
import PartEForm from './pages/forms/PartEForm';
import { FormProvider } from './context/FormContext';
import { ToastProvider } from './context/ToastContext';

// Use empty string / root basename in production so app renders at domain root
const routerBasename = import.meta.env.VITE_ROUTER_BASENAME ?? (import.meta.env.DEV ? '/faculty/appraisal' : '');

function App() {
  return (
    <ToastProvider>
      <FormProvider>
        <Router basename={routerBasename}>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="part-a" element={<PartAForm />} />
              <Route path="part-b" element={<PartBForm />} />
              <Route path="part-c" element={<PartCForm />} />
              <Route path="part-d" element={<PartDForm />} />
              <Route path="part-e" element={<PartEForm />} />
            </Route>
          </Routes>
        </Router>
      </FormProvider>
    </ToastProvider>
  );
}

export default App;
