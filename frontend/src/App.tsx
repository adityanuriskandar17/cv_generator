import { Route, Routes } from 'react-router-dom';
import { CvListPage } from './pages/CvListPage';
import { CvEditorPage } from './pages/CvEditorPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<CvListPage />} />
      <Route path="/cv/:id" element={<CvEditorPage />} />
    </Routes>
  );
}

export default App;
