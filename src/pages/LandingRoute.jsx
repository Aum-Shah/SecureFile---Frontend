import { useNavigate } from 'react-router-dom';
import Landing from '../components/Landing';

export default function LandingRoute() {
  const navigate = useNavigate();
  return <Landing onStart={() => navigate('/dashboard')} />;
}
