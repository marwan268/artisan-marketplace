import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/layouts/Navbar';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage'; 
import ContactPage from './pages/ContactPage';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-white">
        <Navbar />
        <main className="pt-20">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/shop" element={<div>Shop Page</div>} />
            <Route path="/contact" element={<ContactPage />} /> {/* Fixed: Only one /contact route */}
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;