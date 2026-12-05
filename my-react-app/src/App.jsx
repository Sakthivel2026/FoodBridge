import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './components/Context/AuthContext';
import AppRouts from './components/Routes/AppRouts';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRouts />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
