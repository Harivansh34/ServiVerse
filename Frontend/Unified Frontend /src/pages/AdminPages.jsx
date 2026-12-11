
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Users,
  UserRoundCheck,
  CalendarDays,
  ShieldAlert,
  CheckCircle2,
  Check,
  Save,
  Camera,
  Trash2,
} from 'lucide-react';

import {
  getAdminUsers,
  updateUserBlock,
  updateUserStatus,
  getAdminProviders,
  verifyProvider,
  getAdminServices,
  createAdminService,
  updateAdminService,
  deleteAdminService,
  getAdminBookings,
  updateUserProfile,
  getAssetUrl,
  apiRequest,
} from '../services/api';

import {
  PageHeading,
  StatCard,
  StatusBadge,
  SearchBox,
  EmptyState,
  TableShell,
  Panel,
  PrimaryButton,
  SelectFilter,
} from '../components/UI';

import {
  LoadingState,
  ErrorMessage,
  SuccessMessage,
} from '../components/Feedback';

const dateText = value =>
  value ? new Date(value).toLocaleDateString() : '—';

const nameOf = value => value?.name || '—';
const serviceOf = value => value?.name || '—';

const getInitials = name =>
  (name || 'U')
    .split(' ')
    .filter(Boolean)
    .map(x => x[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

function UserAvatar({ name, image, className = 'avatar pastel', size = 44 }) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [image]);

  const imageUrl = image ? getAssetUrl(image) : '';

  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        minWidth: size,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '50%',
        flexShrink: 0,
      }}
    >
      <span>{getInitials(name)}</span>

      {imageUrl && !imageError && (
        <img
          src={imageUrl}
          alt={`${name || 'User'} profile`}
          onError={() => setImageError(true)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            borderRadius: '50%',
          }}
        />
      )}
    </div>
  );
}

function useRemote(load, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      setData(await load());
    } catch (e) {
      setError(e.message || 'Unable to load data');
    } finally {
      setLoading(false);
    }
  }, deps);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, loading, error, reload, setData };
}

export function AdminDashboard() {
  const users = useRemote(async () => (await getAdminUsers()).users || []);
  const providers = useRemote(async () => (await getAdminProviders()).providers || []);
  const bookings = useRemote(async () => (await getAdminBookings()).bookings || []);

  const u = users.data || [];
  const p = providers.data || [];
  const b = bookings.data || [];

  const loading = users.loading || providers.loading || bookings.loading;
  const error = users.error || providers.error || bookings.error;

  const stats = [
    ['Total users', u.length, 'Registered accounts', Users],
    ['Customers', u.filter(x => x.role === 'customer').length, 'Customer accounts', Users],
    ['Providers', p.length, 'Provider profiles', UserRoundCheck],
    ['Total bookings', b.length, 'All bookings', CalendarDays],
    ['Pending verification', p.filter(x => !x.verified).length, 'Require review', ShieldAlert],
    ['Completed bookings', b.filter(x => x.status === 'completed').length, 'Successfully completed', CheckCircle2],
  ];

  return (
    <>
      <div className="welcome-banner admin-welcome">
        <div>
          <span className="welcome-tag">ADMINISTRATION</span>
          <h2>Welcome back, Admin 👋</h2>
          <p>Live overview calculated from the admin APIs.</p>
        </div>
        <div className="welcome-art">
          <div className="art-circle" />
          <ShieldAlert size={56} />
        </div>
      </div>

      <ErrorMessage
        message={error}
        onRetry={() => {
          users.reload();
          providers.reload();
          bookings.reload();
        }}
      />

      <div className="stats-grid">
        {stats.map(([label, value, change, Icon], i) => (
          <StatCard
            key={label}
            label={label}
            value={loading ? '—' : value}
            change={change}
            icon={Icon}
            tone={['blue', 'purple', 'green', 'orange', 'orange', 'green'][i]}
          />
        ))}
      </div>

      <div className="admin-lower">
        <Panel
          title="Provider verification queue"
          subtitle="Profiles awaiting verification"
        >
          {loading ? (
            <LoadingState />
          ) : p.filter(x => !x.verified).length ? (
            <TableShell>
              <thead>
                <tr>
                  <th>Provider</th>
                  <th>Services</th>
                  <th>Location</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {p.filter(x => !x.verified).slice(0, 5).map(x => (
                  <tr key={x._id}>
                    <td>
                      <div className="person-cell">
                        <UserAvatar
                          name={x.userId?.name || 'Provider'}
                          image={x.userId?.profileImage}
                        />
                        <strong>{x.userId?.name || 'Provider'}</strong>
                      </div>
                    </td>
                    <td>{(x.services || []).map(serviceOf).join(', ')}</td>
                    <td>{x.location}</td>
                    <td><StatusBadge status="Pending" /></td>
                  </tr>
                ))}
              </tbody>
            </TableShell>
          ) : (
            <EmptyState
              title="No pending providers"
              description="All provider profiles are verified."
            />
          )}
        </Panel>

        <Panel title="Booking snapshot" subtitle="Current booking status counts">
          <div className="snapshot-list">
            {['pending', 'accepted', 'completed', 'rejected', 'cancelled'].map(s => (
              <div key={s}>
                <span>
                  <i className={`snapshot-dot ${s}`} />
                  {s}
                </span>
                <strong>
                  {loading ? '—' : b.filter(x => x.status === s).length}
                </strong>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </>
  );
}

export function ManageUsers() {
  const state = useRemote(async () => (await getAdminUsers()).users || []);

  const [query, setQuery] = useState('');
  const [role, setRole] = useState('All');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const rows = (state.data || []).filter(
    u =>
      (role === 'All' || u.role === role) &&
      `${u.name} ${u.email} ${u.phone}`.toLowerCase().includes(query.toLowerCase())
  );

  const mutate = async (user, kind) => {
    setBusy(user._id);
    setError('');
    setSuccess('');

    try {
      if (kind === 'block') {
        await updateUserBlock(user._id, !user.isBlocked);
      } else {
        await updateUserStatus(user._id, !user.isActive);
      }

      setSuccess('User account updated.');
      await state.reload();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy('');
    }
  };

  return (
    <>
      <PageHeading
        eyebrow="USER ADMINISTRATION"
        title="Manage users"
        description="Review customer and provider accounts."
      />

      <ErrorMessage message={state.error || error} onRetry={state.reload} />
      <SuccessMessage message={success} />

      <Panel title="All users" subtitle="User records from the admin API">
        <div className="table-toolbar">
          <SearchBox
            value={query}
            onChange={setQuery}
            placeholder="Search name, email or phone"
          />
          <SelectFilter
            value={role}
            onChange={setRole}
            options={['All', 'customer', 'provider', 'admin']}
          />
        </div>

        {state.loading ? (
          <LoadingState />
        ) : rows.length ? (
          <TableShell>
            <thead>
              <tr>
                <th>User</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Account</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(u => (
                <tr key={u._id}>
                  <td>
                    <div className="person-cell">
                      <UserAvatar
                        name={u.name}
                        image={u.profileImage}
                      />
                      <div>
                        <strong>{u.name}</strong>
                        <small>{u.email}</small>
                      </div>
                    </div>
                  </td>
                  <td>{u.phone}</td>
                  <td>{u.role}</td>
                  <td>
                    <StatusBadge status={u.isBlocked ? 'Blocked' : u.isActive ? 'Active' : 'Inactive'} />
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="btn btn-small secondary"
                        disabled={busy === u._id || u.role === 'admin'}
                        onClick={() => mutate(u, 'block')}
                      >
                        {u.isBlocked ? 'Unblock' : 'Block'}
                      </button>
                      <button
                        className="btn btn-small secondary"
                        disabled={busy === u._id || u.role === 'admin'}
                        onClick={() => mutate(u, 'status')}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        ) : (
          <EmptyState />
        )}
      </Panel>
    </>
  );
}

export function ManageProviders() {
  const state = useRemote(async () => (await getAdminProviders()).providers || []);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const rows = (state.data || []).filter(
    p =>
      (filter === 'All' || (filter === 'Verified' ? p.verified : !p.verified)) &&
      `${p.userId?.name || ''} ${p.location || ''} ${(p.services || []).map(serviceOf).join(' ')}`
        .toLowerCase()
        .includes(query.toLowerCase())
  );

  const toggle = async p => {
    setBusy(p._id);
    setError('');
    setSuccess('');

    try {
      await verifyProvider(p._id, !p.verified);
      setSuccess(p.verified ? 'Provider verification removed.' : 'Provider verified successfully.');
      await state.reload();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy('');
    }
  };

  return (
    <>
      <PageHeading
        eyebrow="PROVIDER ADMINISTRATION"
        title="Manage providers"
        description="Review provider profiles and verification status."
      />

      <ErrorMessage message={state.error || error} onRetry={state.reload} />
      <SuccessMessage message={success} />

      <Panel title="Provider directory" subtitle={`${rows.length} provider profiles`}>
        <div className="table-toolbar">
          <SearchBox value={query} onChange={setQuery} placeholder="Search provider" />
          <SelectFilter value={filter} onChange={setFilter} options={['All', 'Pending', 'Verified']} />
        </div>

        {state.loading ? (
          <LoadingState />
        ) : rows.length ? (
          <TableShell>
            <thead>
              <tr>
                <th>Provider</th>
                <th>Services</th>
                <th>Experience</th>
                <th>Location</th>
                <th>Verification</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(p => (
                <tr key={p._id}>
                  <td>
                    <div className="person-cell">
                      <UserAvatar
                        name={p.userId?.name || 'Provider'}
                        image={p.userId?.profileImage}
                      />
                      <div>
                        <strong>{p.userId?.name || '—'}</strong>
                        <small>{p.userId?.email}</small>
                      </div>
                    </div>
                  </td>
                  <td>{(p.services || []).map(serviceOf).join(', ') || '—'}</td>
                  <td>{p.experience} years</td>
                  <td>{p.location}</td>
                  <td><StatusBadge status={p.verified ? 'Verified' : 'Pending'} /></td>
                  <td>
                    <button
                      className="btn btn-small"
                      disabled={busy === p._id}
                      onClick={() => toggle(p)}
                    >
                      <Check size={14} />
                      {p.verified ? 'Unverify' : 'Verify'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        ) : (
          <EmptyState />
        )}
      </Panel>
    </>
  );
}

export function ManageServices() {
  const state = useRemote(async () => (await getAdminServices()).services || []);

  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    image: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const rows = (state.data || []).filter(
    s => `${s.name} ${s.category}`.toLowerCase().includes(query.toLowerCase())
  );

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '', category: '', image: '' });
    setModal(true);
  };

  const openEdit = s => {
    setEditing(s);
    setForm({
      name: s.name || '',
      description: s.description || '',
      category: s.category || '',
      image: s.image || '',
    });
    setModal(true);
  };

  const save = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');

    try {
      if (editing) {
        await updateAdminService(editing._id, form);
      } else {
        await createAdminService(form);
      }

      setModal(false);
      setSuccess(editing ? 'Service updated successfully.' : 'Service created successfully.');
      await state.reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async s => {
    if (!window.confirm(`Delete service "${s.name}"?`)) return;

    setBusy(true);
    setError('');
    setSuccess('');

    try {
      await deleteAdminService(s._id);
      setSuccess('Service deleted successfully.');
      await state.reload();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeading
        eyebrow="CATALOG MANAGEMENT"
        title="Manage services"
        description="Create, update and remove marketplace services."
        action={<PrimaryButton onClick={openCreate}>+ Add service</PrimaryButton>}
      />

      <ErrorMessage message={state.error || error} onRetry={state.reload} />
      <SuccessMessage message={success} />

      <Panel title="Service catalogue" subtitle="Service records from the admin API">
        <div className="table-toolbar">
          <SearchBox value={query} onChange={setQuery} placeholder="Search services" />
        </div>

        {state.loading ? (
          <LoadingState />
        ) : rows.length ? (
          <TableShell>
            <thead>
              <tr>
                <th>Service name</th>
                <th>Category</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(s => (
                <tr key={s._id}>
                  <td><strong>{s.name}</strong></td>
                  <td>{s.category}</td>
                  <td>{s.description}</td>
                  <td>
                    <div className="row-actions">
                      <button className="btn btn-small secondary" onClick={() => openEdit(s)}>
                        Edit
                      </button>
                      <button
                        className="icon-btn danger-hover"
                        disabled={busy}
                        title="Delete service"
                        onClick={() => remove(s)}
                      >
                        ×
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        ) : (
          <EmptyState />
        )}
      </Panel>

      {modal && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={save}>
            <div className="modal-head">
              <div>
                <h3>{editing ? 'Edit service' : 'Add service'}</h3>
                <p>Fields follow the backend Service model.</p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setModal(false)}>
                ×
              </button>
            </div>

            {[
              ['name', 'Service name'],
              ['description', 'Description'],
              ['category', 'Category'],
              ['image', 'Image URL (optional)'],
            ].map(([key, label]) => (
              <div className="field" key={key}>
                <label>{label}</label>
                {key === 'description' ? (
                  <textarea
                    required
                    rows="3"
                    value={form[key]}
                    onChange={e => setForm({ ...form, [key]: e.target.value })}
                  />
                ) : (
                  <input
                    required={key !== 'image'}
                    value={form[key]}
                    onChange={e => setForm({ ...form, [key]: e.target.value })}
                  />
                )}
              </div>
            ))}

            <ErrorMessage message={error} />

            <div className="form-actions">
              <PrimaryButton variant="secondary" onClick={() => setModal(false)}>
                Cancel
              </PrimaryButton>
              <PrimaryButton type="submit" disabled={busy}>
                <Save size={15} />
                {busy ? 'Saving...' : 'Save service'}
              </PrimaryButton>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

export function ManageBookings() {
  const state = useRemote(async () => (await getAdminBookings()).bookings || []);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');

  const rows = (state.data || []).filter(
    b =>
      (filter === 'All' || b.status === filter) &&
      `${b._id} ${b.customerId?.name || ''} ${b.providerId?.userId?.name || ''} ${b.serviceId?.name || ''}`
        .toLowerCase()
        .includes(query.toLowerCase())
  );

  return (
    <>
      <PageHeading
        eyebrow="BOOKING ADMINISTRATION"
        title="Manage bookings"
        description="Monitor bookings across customers and providers."
      />

      <ErrorMessage message={state.error} onRetry={state.reload} />

      <Panel title="All bookings" subtitle="Booking records from the admin API">
        <div className="table-toolbar">
          <SearchBox
            value={query}
            onChange={setQuery}
            placeholder="Search booking, customer or service"
          />
          <SelectFilter
            value={filter}
            onChange={setFilter}
            options={['All', 'pending', 'accepted', 'rejected', 'completed', 'cancelled']}
          />
        </div>

        {state.loading ? (
          <LoadingState />
        ) : rows.length ? (
          <TableShell>
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Provider</th>
                <th>Service</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(b => (
                <tr key={b._id}>
                  <td><strong>{b._id}</strong></td>
                  <td>{nameOf(b.customerId)}</td>
                  <td>{b.providerId?.userId?.name || '—'}</td>
                  <td>{serviceOf(b.serviceId)}</td>
                  <td>{dateText(b.date)}</td>
                  <td><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        ) : (
          <EmptyState />
        )}
      </Panel>
    </>
  );
}

export function AdminProfile() {
  const { user, refreshUser } = useAuth();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [imageError, setImageError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [removingImage, setRemovingImage] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setForm({
      name: user?.name || '',
      phone: user?.phone || '',
      address: user?.address || '',
    });
  }, [user]);

  useEffect(() => {
    if (!selectedImage) {
      setPreview('');
      return;
    }

    const objectUrl = URL.createObjectURL(selectedImage);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedImage]);

  useEffect(() => {
    setImageError(false);
  }, [user?.profileImage, preview]);

  const handleChange = e => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageChange = e => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      e.target.value = '';
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setError('Image size must be less than 4 MB.');
      e.target.value = '';
      return;
    }

    setError('');
    setSuccess('');
    setSelectedImage(file);
  };

  const handleSubmit = async e => {
    e.preventDefault();

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const formData = new FormData();
      formData.append('name', form.name.trim());
      formData.append('phone', form.phone.trim());
      formData.append('address', form.address.trim());

      if (selectedImage) {
        formData.append('profileImage', selectedImage);
      }

      await updateUserProfile(formData);
      setSelectedImage(null);
      await refreshUser();

      setSuccess('Admin profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Unable to update admin profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveImage = async () => {
    if (selectedImage) {
      setSelectedImage(null);
      setSuccess('Selected photo discarded.');
      setError('');
      return;
    }

    if (!user?.profileImage) return;

    setRemovingImage(true);
    setError('');
    setSuccess('');

    try {
      await apiRequest('/auth/profile-image', {
        method: 'DELETE',
      });

      await refreshUser();
      setSuccess('Profile photo removed successfully.');
    } catch (err) {
      setError(err.message || 'Unable to remove profile photo.');
    } finally {
      setRemovingImage(false);
    }
  };

  const currentImage = preview || (user?.profileImage ? getAssetUrl(user.profileImage) : '');
  const showImage = currentImage && !imageError;

  return (
    <>
      <PageHeading
        eyebrow="ACCOUNT SETTINGS"
        title="Admin profile"
        description="View and update your administrator account information."
      />

      <div className="profile-layout">
        <section className="panel profile-main">
          <div className="profile-cover" />

          <div className="profile-identity">
            <div
              className="profile-avatar"
              style={{
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span>{getInitials(user?.name || 'Administrator')}</span>

              {showImage && (
                <img
                  src={currentImage}
                  alt="Admin profile"
                  onError={() => setImageError(true)}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    borderRadius: 'inherit',
                  }}
                />
              )}
            </div>

            <div>
              <h2>{user?.name || 'Administrator'}</h2>
              <p>Platform administrator</p>
            </div>

            <StatusBadge status="Active" />
          </div>

          <div className="profile-section">
            <h3>Account information</h3>

            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-icon">✉</span>
                <div>
                  <small>Email address</small>
                  <strong>{user?.email || '—'}</strong>
                </div>
              </div>

              <div className="detail-item">
                <span className="detail-icon">☎</span>
                <div>
                  <small>Account role</small>
                  <strong>Administrator</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="profile-section">
            <h3>Edit profile details</h3>

            <form onSubmit={handleSubmit}>
              <div className="field">
                <label>Profile photo</label>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '18px',
                    flexWrap: 'wrap',
                    marginTop: '8px',
                  }}
                >
                  <div
                    style={{
                      width: '92px',
                      height: '92px',
                      minWidth: '92px',
                      borderRadius: '50%',
                      overflow: 'hidden',
                      background: '#eef2ff',
                      color: '#4338ca',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '26px',
                      fontWeight: 700,
                      position: 'relative',
                    }}
                  >
                    {getInitials(user?.name || 'Administrator')}

                    {showImage && (
                      <img
                        src={currentImage}
                        alt="Profile preview"
                        onError={() => setImageError(true)}
                        style={{
                          position: 'absolute',
                          inset: 0,
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                      />
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="admin-profile-image"
                      className="btn btn-small secondary"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '7px',
                        cursor: 'pointer',
                        marginBottom: '8px',
                      }}
                    >
                      <Camera size={15} />
                      {user?.profileImage || selectedImage ? 'Change photo' : 'Upload photo'}
                    </label>

                    <input
                      id="admin-profile-image"
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
                      onChange={handleImageChange}
                      style={{
                        position: 'absolute',
                        width: '1px',
                        height: '1px',
                        padding: 0,
                        margin: '-1px',
                        overflow: 'hidden',
                        clip: 'rect(0, 0, 0, 0)',
                        whiteSpace: 'nowrap',
                        border: 0,
                      }}
                    />

                    {(user?.profileImage || selectedImage) && (
                      <button
                        type="button"
                        className="btn btn-small secondary"
                        onClick={handleRemoveImage}
                        disabled={removingImage || loading}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '7px',
                          marginLeft: '8px',
                        }}
                      >
                        <Trash2 size={14} />
                        {removingImage ? 'Removing...' : 'Remove photo'}
                      </button>
                    )}

                    <small style={{ display: 'block', color: '#64748b', marginTop: '5px' }}>
                      JPG, PNG, WEBP or GIF. Maximum size: 4 MB.
                    </small>
                  </div>
                </div>
              </div>

              <div className="field">
                <label htmlFor="admin-name">Full name</label>
                <input
                  id="admin-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  required
                  minLength="2"
                />
              </div>

              <div className="field">
                <label htmlFor="admin-phone">Phone number</label>
                <input
                  id="admin-phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="field">
                <label htmlFor="admin-address">Address</label>
                <textarea
                  id="admin-address"
                  name="address"
                  rows="3"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Enter your address"
                />
              </div>

              <ErrorMessage message={error} />
              <SuccessMessage message={success} />

              <div className="form-actions">
                <PrimaryButton type="submit" disabled={loading || removingImage}>
                  <Save size={16} />
                  {loading ? 'Saving...' : 'Save changes'}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </section>
      </div>
    </>
  );
}
