import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import './Dashboard.css';

const CATEGORIES = ['Academic', 'Hostel', 'Transport', 'Other'];
const STATUSES = ['Pending', 'Resolved'];

const emptyForm = { title: '', description: '', category: 'Academic', status: 'Pending' };

export default function Dashboard() {
  const navigate = useNavigate();
  const studentName = localStorage.getItem('studentName') || 'Student';

  const [grievances, setGrievances] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchGrievances = useCallback(async () => {
    setLoading(true);
    try {
      const url = searchQuery
        ? `/grievances/search?title=${encodeURIComponent(searchQuery)}`
        : '/grievances';
      const res = await api.get(url);
      setGrievances(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
      } else {
        setError('Failed to fetch grievances');
      }
    } finally {
      setLoading(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    fetchGrievances();
  }, [fetchGrievances, navigate]);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('studentName');
    navigate('/login');
  };

  const showSuccess = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleFormChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFormLoading(true);
    try {
      if (editId) {
        await api.put(`/grievances/${editId}`, form);
        showSuccess('Grievance updated successfully!');
      } else {
        await api.post('/grievances', form);
        showSuccess('Grievance submitted successfully!');
      }
      setForm(emptyForm);
      setEditId(null);
      fetchGrievances();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEdit = (g) => {
    setEditId(g._id);
    setForm({
      title: g.title,
      description: g.description,
      category: g.category,
      status: g.status,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this grievance?')) return;
    try {
      await api.delete(`/grievances/${id}`);
      showSuccess('Grievance deleted.');
      fetchGrievances();
    } catch (err) {
      setError('Delete failed');
    }
  };

  const cancelEdit = () => {
    setEditId(null);
    setForm(emptyForm);
    setError('');
  };

  const statusBadge = (status) =>
    status === 'Resolved' ? 'badge badge-resolved' : 'badge badge-pending';

  return (
    <div className="dashboard">
      {/* Navbar */}
      <header className="navbar">
        <div className="navbar-brand">
          <span className="brand-icon">🎓</span>
          <span>Grievance Portal</span>
        </div>
        <div className="navbar-right">
          <span className="welcome-text">Welcome, {studentName}</span>
          <button className="btn btn-logout" id="logout-btn" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        {/* Alerts */}
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {/* Form Section */}
        <section className="card form-card">
          <h2>{editId ? '✏️ Update Grievance' : '📝 Submit New Grievance'}</h2>
          <form onSubmit={handleSubmit} className="grievance-form" id="grievance-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="title">Title</label>
                <input
                  id="title"
                  type="text"
                  name="title"
                  placeholder="Brief title of your grievance"
                  value={form.title}
                  onChange={handleFormChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="category">Category</label>
                <select
                  id="category"
                  name="category"
                  value={form.category}
                  onChange={handleFormChange}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                placeholder="Describe your grievance in detail..."
                value={form.description}
                onChange={handleFormChange}
                rows={4}
                required
              />
            </div>
            {editId && (
              <div className="form-group">
                <label htmlFor="status">Status</label>
                <select id="status" name="status" value={form.status} onChange={handleFormChange}>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" id="submit-grievance-btn" disabled={formLoading}>
                {formLoading ? 'Saving...' : editId ? 'Update Grievance' : 'Submit Grievance'}
              </button>
              {editId && (
                <button type="button" className="btn btn-ghost" onClick={cancelEdit}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Grievances List */}
        <section className="card list-card">
          <div className="list-header">
            <h2>📋 My Grievances</h2>
            <div className="search-box">
              <input
                id="search-input"
                type="text"
                placeholder="🔍 Search by title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="loading-state">Loading grievances...</div>
          ) : grievances.length === 0 ? (
            <div className="empty-state">
              <span>📭</span>
              <p>{searchQuery ? 'No grievances match your search.' : 'No grievances submitted yet.'}</p>
            </div>
          ) : (
            <div className="grievance-list">
              {grievances.map((g) => (
                <div className="grievance-item" key={g._id}>
                  <div className="grievance-info">
                    <div className="grievance-title-row">
                      <h3>{g.title}</h3>
                      <span className={statusBadge(g.status)}>{g.status}</span>
                    </div>
                    <p className="grievance-description">{g.description}</p>
                    <div className="grievance-meta">
                      <span className="category-tag">{g.category}</span>
                      <span className="date-text">
                        {new Date(g.date).toLocaleDateString('en-IN', {
                          day: '2-digit', month: 'short', year: 'numeric'
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="grievance-actions">
                    <button
                      className="btn btn-edit"
                      id={`edit-btn-${g._id}`}
                      onClick={() => handleEdit(g)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-delete"
                      id={`delete-btn-${g._id}`}
                      onClick={() => handleDelete(g._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
