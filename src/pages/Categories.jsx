import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../icons/IconSprite';
import Modal from '../components/common/Modal';
import { fmtMAD } from '../utils/format';

const ICONS = ['food', 'transport', 'fun', 'shopping', 'health', 'education', 'bills', 'other', 'tag', 'goal', 'sub', 'wallet'];
const COLORS = ['#ffab00', '#00e5ff', '#d500f9', '#3d5afe', '#00bfa5', '#40c4ff', '#ff1744', '#78909c', '#64dd17'];

function CategoryModal({ open, onClose, editing }) {
  const { addCategory, updateCategory } = useApp();
  const [name, setName] = useState(editing?.name || '');
  const [icon, setIcon] = useState(editing?.icon || 'tag');
  const [color, setColor] = useState(editing?.color || COLORS[0]);

  React.useEffect(() => {
    if (open) { setName(editing?.name || ''); setIcon(editing?.icon || 'tag'); setColor(editing?.color || COLORS[0]); }
  }, [open, editing]);

  const canSubmit = name.trim();
  const submit = () => {
    if (!canSubmit) return;
    if (editing) updateCategory(editing.id, { name: name.trim(), icon, color });
    else addCategory({ name: name.trim(), icon, color, nameEn: name.trim() });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'تعديل التصنيف' : 'تصنيف جديد'} icon="cat">
      <div className="m-body">
        <div className="f-grp">
          <label className="f-lbl">اسم التصنيف</label>
          <input className="f-in" type="text" placeholder="مثال: هدايا" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="f-grp">
          <label className="f-lbl">الأيقونة</label>
          <div className="cat-mat">
            {ICONS.map((ic) => (
              <div key={ic} className={'c-tile' + (icon === ic ? ' on' : '')} onClick={() => setIcon(ic)}>
                <div className="ci"><Icon name={ic} size={16} style={{ color }} /></div>
              </div>
            ))}
          </div>
        </div>
        <div className="f-grp">
          <label className="f-lbl">اللون</label>
          <div className="color-row">
            {COLORS.map((c) => <div key={c} className={'c-dot' + (color === c ? ' on' : '')} style={{ background: c }} onClick={() => setColor(c)} />)}
          </div>
        </div>
        <button type="button" className="submit-btn" disabled={!canSubmit} onClick={submit}>// {editing ? 'حفظ' : 'إنشاء'} //</button>
      </div>
    </Modal>
  );
}

export default function Categories() {
  const { categories, transactions, deleteCategory } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const totals = useMemo(() => {
    const map = new Map();
    transactions.forEach((t) => map.set(t.categoryId, (map.get(t.categoryId) || 0) + t.amount));
    return map;
  }, [transactions]);

  const openNew = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (c) => { setEditing(c); setModalOpen(true); };

  return (
    <div className="view active">
      <div className="pg-head">
        <div>
          <div className="pg-title">إدارة <em>التصنيفات</em></div>
          <div className="pg-sub">// CATEGORY MANAGEMENT // {categories.length} TOTAL</div>
        </div>
      </div>

      <div className="cats-grid">
        {categories.map((c) => (
          <div className="cat-card" key={c.id}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: c.color }} />
            <div className="cat-card-top">
              <div className="cat-ico-wrap" style={{ color: c.color, borderColor: `${c.color}44` }}><Icon name={c.icon} size={17} /></div>
              <div style={{ display: 'flex', gap: 5 }}>
                {!c.isIncome && (
                  <>
                    <button type="button" className="ico-btn edit" onClick={() => openEdit(c)}><Icon name="edit" size={11} /></button>
                    <button type="button" className="ico-btn del" onClick={() => deleteCategory(c.id)}><Icon name="del" size={11} /></button>
                  </>
                )}
              </div>
            </div>
            <div className="cat-card-name">{c.name}</div>
            {c.isIncome && <span className="cat-system-badge" style={{ marginBottom: 6, display: 'inline-block' }}>دخل</span>}
            <div className="cat-stat">{fmtMAD(totals.get(c.id) || 0)} MAD إجمالي</div>
          </div>
        ))}
        <div className="acc-add-card" onClick={openNew} style={{ minHeight: 130 }}>
          <div className="acc-add-ico">+</div>
          <div className="acc-add-lbl">تصنيف جديد</div>
        </div>
      </div>

      <CategoryModal open={modalOpen} onClose={() => setModalOpen(false)} editing={editing} />
    </div>
  );
}
