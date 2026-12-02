import { useEffect, useState } from 'react';
import Alert from '../components/Alert.jsx';
import Field from '../components/Field.jsx';
import { api } from '../api.js';

const TYPES = ['Cubículo', 'Sala', 'Laboratorio'];
const EMPTY_FORM = { id: null, name: '', type: '', capacity: '', equipment: '' };
const REQUIRED = ['name', 'type', 'capacity'];

const toForm = (space) => ({
  ...space,
  capacity: String(space.capacity),
  equipment: space.equipment.join(', '),
});

/** Catalog screen for the space manager (HU-06), based on screen 5 of the prototype. */
export default function CatalogPage({ token, onSessionExpired }) {
  const [spaces, setSpaces] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [invalid, setInvalid] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const handleFailure = (requestError) => {
    if (requestError.status === 401) onSessionExpired();
    setError(requestError.message);
    setInvalid(requestError.fields || []);
  };

  const loadSpaces = () => api('/spaces', { token }).then(setSpaces).catch(handleFailure);

  // Loads the catalog once, when the screen opens.
  useEffect(() => {
    loadSpaces();
  }, []);

  const select = (space) => {
    setForm(space ? toForm(space) : EMPTY_FORM);
    setInvalid([]);
    setError('');
    setSuccess('');
  };

  const update = (name) => (event) => setForm({ ...form, [name]: event.target.value });

  const handleSave = async (event) => {
    event.preventDefault();
    setSuccess('');
    const empty = REQUIRED.filter((name) => !String(form[name]).trim());
    if (empty.length > 0) {
      setInvalid(empty);
      setError('Completa los campos obligatorios');
      return;
    }
    setSaving(true);
    try {
      const body = {
        name: form.name,
        type: form.type,
        capacity: form.capacity,
        equipment: form.equipment,
      };
      const path = form.id ? `/spaces/${form.id}` : '/spaces';
      const saved = await api(path, { method: form.id ? 'PUT' : 'POST', token, body });
      await loadSpaces();
      select(saved);
      setSuccess(form.id ? 'Cambios guardados' : 'Espacio registrado en el catálogo');
    } catch (requestError) {
      handleFailure(requestError);
    } finally {
      setSaving(false);
    }
  };

  const fieldError = (name) => {
    if (!invalid.includes(name)) return '';
    return String(form[name]).trim() ? 'Revisa este dato' : 'Campo obligatorio';
  };

  return (
    <>
      <div className="page-title">
        <h1>Catálogo de espacios</h1>
        <p className="muted">Registra y edita los espacios que se pueden reservar.</p>
      </div>
      <div className="catalog">
        <section className="card catalog-list">
          <div className="card-head">
            <h2>Espacios registrados ({spaces.length})</h2>
            <button type="button" className="button" onClick={() => select(null)}>
              + Nuevo espacio
            </button>
          </div>
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Tipo</th>
                <th>Cap.</th>
                <th>Estado</th>
                <th aria-label="Acciones" />
              </tr>
            </thead>
            <tbody>
              {spaces.map((space) => (
                <tr key={space.id} className={space.id === form.id ? 'row-selected' : ''}>
                  <td>{space.name}</td>
                  <td>{space.type}</td>
                  <td>{space.capacity}</td>
                  <td>
                    <span className="badge badge-ok">Disponible</span>
                  </td>
                  <td>
                    <button type="button" className="link" onClick={() => select(space)}>
                      Editar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <form className="card catalog-form" onSubmit={handleSave} noValidate>
          <h2>{form.id ? 'Editar espacio' : 'Nuevo espacio'}</h2>
          <Alert>{error}</Alert>
          <Alert type="success">{success}</Alert>
          <Field label="Nombre *" htmlFor="name" error={fieldError('name')}>
            <input
              id="name"
              value={form.name}
              onChange={update('name')}
              placeholder="Cubículo C-120"
            />
          </Field>
          <div className="form-row">
            <Field label="Tipo *" htmlFor="space-type" error={fieldError('type')}>
              <select id="space-type" value={form.type} onChange={update('type')}>
                <option value="">Selecciona</option>
                {TYPES.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </Field>
            <Field label="Capacidad *" htmlFor="capacity" error={fieldError('capacity')}>
              <input
                id="capacity"
                type="number"
                min="1"
                value={form.capacity}
                onChange={update('capacity')}
              />
            </Field>
          </div>
          <Field label="Equipamiento" htmlFor="equipment" hint="Separa cada elemento con una coma.">
            <input
              id="equipment"
              value={form.equipment}
              onChange={update('equipment')}
              placeholder="Pizarrón, Pantalla"
            />
          </Field>
          <div className="form-actions">
            <button type="button" className="button button-secondary" onClick={() => select(null)}>
              Cancelar
            </button>
            <button type="submit" className="button" disabled={saving}>
              {saving ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
