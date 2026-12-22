import { useCallback, useEffect, useState } from 'react';

import BrandSplash from './BrandSplash.jsx';

// Relative path: works at the root, in Vite dev, and under /apps/x-act-le/ in the preview hub.
async function api(path, options = {}) {
  const res = await fetch(`api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

const ROLES = ['owner', 'admin', 'member'];
const PLANS = ['starter', 'pro'];

export default function App() {
  const [introDone, setIntroDone] = useState(false);
  const [tenants, setTenants] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');
  const [showTenantForm, setShowTenantForm] = useState(false);
  const [newTenant, setNewTenant] = useState({ name: '', plan: 'starter' });
  const [newMember, setNewMember] = useState({ name: '', email: '', role: 'member' });
  const [busy, setBusy] = useState(false);

  const loadTenants = useCallback(async () => {
    const list = await api('/tenants');
    setTenants(list);
    return list;
  }, []);

  const loadDetail = useCallback(async (id) => {
    const data = await api(`/tenants/${id}`);
    setDetail(data);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const list = await loadTenants();
        if (list.length) setActiveId(list[0].id);
      } catch (err) {
        setError(err.message);
      }
    })();
  }, [loadTenants]);

  useEffect(() => {
    if (activeId == null) {
      setDetail(null);
      return;
    }
    loadDetail(activeId).catch((err) => setError(err.message));
  }, [activeId, loadDetail]);

  async function run(action) {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function selectTenant(id) {
    setActiveId(id);
    setNewMember({ name: '', email: '', role: 'member' });
    setError('');
  }

  function createTenant(event) {
    event.preventDefault();
    run(async () => {
      const created = await api('/tenants', {
        method: 'POST',
        body: JSON.stringify(newTenant),
      });
      await loadTenants();
      setNewTenant({ name: '', plan: 'starter' });
      setShowTenantForm(false);
      setActiveId(created.id);
    });
  }

  function deleteTenant(id) {
    if (!window.confirm('Delete this tenant and all of its members?')) return;
    run(async () => {
      await api(`/tenants/${id}`, { method: 'DELETE' });
      const list = await loadTenants();
      setActiveId(list.length ? list[0].id : null);
      if (!list.length) setDetail(null);
    });
  }

  function addMember(event) {
    event.preventDefault();
    run(async () => {
      await api(`/tenants/${activeId}/members`, {
        method: 'POST',
        body: JSON.stringify(newMember),
      });
      await Promise.all([loadDetail(activeId), loadTenants()]);
      setNewMember({ name: '', email: '', role: 'member' });
    });
  }

  function removeMember(memberId) {
    run(async () => {
      await api(`/tenants/${activeId}/members/${memberId}`, { method: 'DELETE' });
      await Promise.all([loadDetail(activeId), loadTenants()]);
    });
  }

  const active = detail?.tenant;

  return (
    <div className="phone">
      {!introDone && <BrandSplash appName="X ACT LE" onDone={() => setIntroDone(true)} />}
      <div className="phone__bar">
        <span>X ACT LE</span>
        <span>Tenant shell</span>
      </div>

      <div className="brand">
        <h1>X ACT LE</h1>
        <p>Multi-tenant manager</p>
      </div>

      <p className="hint">
        Each tenant gets its own space. Member data is kept apart by tenant.
      </p>

      <div className="tenants">
        {tenants.map((tenant) => (
          <button
            key={tenant.id}
            type="button"
            className={`chip${tenant.id === activeId ? ' chip--active' : ''}`}
            onClick={() => selectTenant(tenant.id)}
          >
            {tenant.name}
            <span className="chip__count">{tenant.member_count}</span>
          </button>
        ))}
        {tenants.length === 0 && <p className="empty">No tenants yet.</p>}
      </div>

      {active && (
        <section className="panel">
          <div className="panel__head">
            <div>
              <h2>{active.name}</h2>
              <span className="panel__meta">
                {active.plan} plan · id {active.id}
              </span>
            </div>
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => deleteTenant(active.id)}
              disabled={busy}
            >
              Delete
            </button>
          </div>

          {detail.members.length === 0 ? (
            <p className="empty">No members in this tenant.</p>
          ) : (
            <ul className="members">
              {detail.members.map((member) => (
                <li key={member.id} className="member">
                  <div>
                    <div className="member__name">{member.name}</div>
                    <div className="member__email">{member.email}</div>
                  </div>
                  <div className="member__side">
                    <span className="tag">{member.role}</span>
                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={() => removeMember(member.id)}
                      disabled={busy}
                      aria-label={`Remove ${member.name}`}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <form className="form" onSubmit={addMember}>
            <div className="row">
              <input
                type="text"
                placeholder="Name"
                value={newMember.name}
                onChange={(event) => setNewMember({ ...newMember, name: event.target.value })}
                aria-label="Member name"
              />
              <select
                value={newMember.role}
                onChange={(event) => setNewMember({ ...newMember, role: event.target.value })}
                aria-label="Member role"
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="email"
              placeholder="Email"
              value={newMember.email}
              onChange={(event) => setNewMember({ ...newMember, email: event.target.value })}
              aria-label="Member email"
            />
            <button type="submit" className="btn" disabled={busy}>
              Add member
            </button>
          </form>
        </section>
      )}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="spacer" />

      <div className="foot">
        {!showTenantForm ? (
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => setShowTenantForm(true)}
          >
            + New tenant
          </button>
        ) : (
          <form className="form" onSubmit={createTenant}>
            <div className="row">
              <input
                type="text"
                placeholder="Tenant name"
                value={newTenant.name}
                onChange={(event) => setNewTenant({ ...newTenant, name: event.target.value })}
                aria-label="Tenant name"
              />
              <select
                value={newTenant.plan}
                onChange={(event) => setNewTenant({ ...newTenant, plan: event.target.value })}
                aria-label="Tenant plan"
              >
                {PLANS.map((plan) => (
                  <option key={plan} value={plan}>
                    {plan}
                  </option>
                ))}
              </select>
            </div>
            <div className="row">
              <button type="submit" className="btn" disabled={busy}>
                Create tenant
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setShowTenantForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
