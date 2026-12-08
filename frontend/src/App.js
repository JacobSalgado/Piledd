import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register'
import NotFound from './pages/NotFound'

import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

import Account from './pages/Account';
import Admin from './pages/Admin';

import Browse from './pages/Browse';

import TitlePage from './pages/TitlePage';

import Characters from './pages/Characters';

import './App.css';

function App() {
  return (
    <div className="App">
      <Navbar />
      <main className="container">
        <Routes>
          
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>}/>
          <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
          <Route path="/browse" elemnt={<Browse />} />
          <Route path="/title/:id" element={<TitlePage />} />
          <Route path="/characters" element={<Characters />} />
          <Route path="/u/:username" element={<Profile />}/>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
