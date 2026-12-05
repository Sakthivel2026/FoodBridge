import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FoodForm from '../../../../common/Food/FoodForm';
import Dashboard from '../../../../common/Layouts/Dashboard';
import useAuth from '../../../../hooks/useAuth';
import DonorService from '../DonorService';

export default function CreateDonor() {
  const { user, notify } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (formData) => {
    setLoading(true);
    setError('');
    try {
      await DonorService.createDonation(formData);
      notify('Food donation listed successfully!', 'success');
      navigate('/donor/my-donations');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dashboard title="Create Food Donation">
      <div className="page-header">
        <div>
          <h1 className="page-title">Post a Surplus Food Donation</h1>
          <p className="page-subtitle">
            Provide accurate preparation times, storage instructions, and pickup
            deadlines so NGOs can respond safely.
          </p>
        </div>
        <Link to="/donor/my-donations" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to My Donations
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <FoodForm
          initialValues={{ pickupAddress: user?.address || '' }}
          onSubmit={handleSubmit}
          loading={loading}
          submitLabel="Publish Food Donation"
        />
      </div>
    </Dashboard>
  );
}
