import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const EditProperty = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [property, setProperty] = useState(null);

  // Editable fields
  const [price, setPrice] = useState('');
  const [maintenance, setMaintenance] = useState('');
  const [deposit, setDeposit] = useState('');
  const [leaseTerms, setLeaseTerms] = useState({ minimumDuration: '', renewalTerms: '' });
  const [faq, setFaq] = useState([]);

  const token = useMemo(() => localStorage.getItem('token'), []);

  useEffect(() => {
    let isMounted = true;
    const fetchProperty = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/properties/${id}`);
        if (!res.ok) throw new Error('Failed to load property');
        const data = await res.json();
        if (!isMounted) return;
        setProperty(data);
        setPrice(data.price ?? '');
        setMaintenance(data.maintenance ?? '');
        setDeposit(data.deposit ?? '');
        setLeaseTerms({
          minimumDuration: data.leaseTerms?.minimumDuration || '',
          renewalTerms: data.leaseTerms?.renewalTerms || ''
        });
        setFaq(Array.isArray(data.faq) ? data.faq.map(i => ({ question: i.question || '', answer: i.answer || '' })) : []);
      } catch (err) {
        console.error(err);
        toast.error('Could not load property');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchProperty();
    return () => { isMounted = false; };
  }, [id]);

  const addFaqRow = () => {
    if (faq.length >= 10) return toast.error('You can add up to 10 FAQs');
    setFaq(prev => [...prev, { question: '', answer: '' }]);
  };

  const removeFaqRow = (idx) => {
    setFaq(prev => prev.filter((_, i) => i !== idx));
  };

  const updateFaqRow = (idx, key, value) => {
    setFaq(prev => prev.map((item, i) => i === idx ? { ...item, [key]: value } : item));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      toast.error('You must be logged in');
      return;
    }
    try {
      setSaving(true);
      const payload = {
        price: Number(price),
        maintenance: maintenance === '' ? 0 : Number(maintenance),
        deposit: deposit === '' ? undefined : Number(deposit),
        leaseTerms: {
          minimumDuration: leaseTerms.minimumDuration?.trim() || '',
          renewalTerms: leaseTerms.renewalTerms?.trim() || ''
        },
        faq: faq
          .map(f => ({ question: (f.question || '').trim(), answer: (f.answer || '').trim() }))
          .filter(f => f.question && f.answer)
      };

      const res = await fetch(`/api/properties/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        console.error('Update failed:', data);
        const msg = data?.message || 'Failed to update property';
        toast.error(msg);
        return;
      }
      toast.success('Property updated');
      navigate(`/properties/${id}`);
    } catch (err) {
      console.error(err);
      toast.error('Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading property...</p>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Property not found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto bg-white shadow-sm border rounded-lg p-6">
        <h1 className="text-2xl font-semibold text-gray-900 mb-6">Edit Property Pricing, Lease Terms & FAQ</h1>
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Pricing */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Rent Price Breakdown</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Base Rent (₹)</label>
                <input type="number" min="0" value={price}
                  onChange={e => setPrice(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Maintenance (₹)</label>
                <input type="number" min="0" value={maintenance}
                  onChange={e => setMaintenance(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Security Deposit (₹)</label>
                <input type="number" min="0" value={deposit}
                  onChange={e => setDeposit(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
            </div>
          </section>

          {/* Lease Terms */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Lease Terms</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Duration</label>
                <input type="text" value={leaseTerms.minimumDuration}
                  onChange={e => setLeaseTerms(prev => ({ ...prev, minimumDuration: e.target.value }))}
                  placeholder="e.g., 11 months"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Renewal Terms</label>
                <input type="text" value={leaseTerms.renewalTerms}
                  onChange={e => setLeaseTerms(prev => ({ ...prev, renewalTerms: e.target.value }))}
                  placeholder="e.g., 5% annual increase"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold text-gray-900">Property FAQ</h2>
              <button type="button" onClick={addFaqRow}
                className="px-3 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700">Add FAQ</button>
            </div>
            {faq.length === 0 && (
              <p className="text-sm text-gray-500 mb-2">No FAQs added yet.</p>
            )}
            <div className="space-y-4">
              {faq.map((item, idx) => (
                <div key={idx} className="border rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex-1 space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Question</label>
                        <input type="text" value={item.question}
                          onChange={e => updateFaqRow(idx, 'question', e.target.value)}
                          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Answer</label>
                        <textarea value={item.answer}
                          onChange={e => updateFaqRow(idx, 'answer', e.target.value)}
                          rows={3}
                          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
                      </div>
                    </div>
                    <button type="button" onClick={() => removeFaqRow(idx)}
                      className="text-sm text-red-600 hover:text-red-700">Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => navigate(-1)}
              className="px-4 py-2 border rounded-lg text-gray-700 hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={saving}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-60">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProperty;
