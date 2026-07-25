import { useSearchParams, useNavigate } from 'react-router-dom';

export default function AIPlay() {
  const [searchParams] = useSearchParams();
  const difficulty = searchParams.get('difficulty') || 'Beginner';
  const navigate = useNavigate();

  return (
    <div className="max-w-lg mx-auto px-4 py-12 text-center">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">AI Powered Quiz</h1>
      <p className="text-gray-600 mb-6">You selected: <strong>{difficulty}</strong></p>
      <p className="text-gray-500 mb-8">AI question generation is not implemented yet. Use Standard Quiz for now.</p>
      <button onClick={() => navigate('/categories')} className="btn-primary">Back to Categories</button>
    </div>
  );
}
