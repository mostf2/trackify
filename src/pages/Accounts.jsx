import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../icons/IconSprite';
import Modal from '../components/common/Modal';
import { ACCOUNT_ICON, ACCOUNT_TYPE_LABEL } from '../components/layout/navConfig';
import { fmtMAD } from '../utils/format';

const ACCOUNT_TYPES = [
  { value: 'cash', label: 'نقد', icon: 'acc-cash' },
  { value: 'bank', label: 'بنك', icon: 'acc-bank' },
  { value: 'card', label: 'بطاقة', icon: 'acc-card' },
  { value: 'savings', label: 'ادخار', icon: 'acc-savings' },
  { value: 'other', label: 'أخرى', icon: 'acc-other' },
];

const COLORS = ['#00e676', '#00d4ff', '#ffab00', '#b388ff', '#ff3d5a', '#40c4ff', '#ff6d00', '#78909c'];

function AccountModal({ open, onClose, editing }) {
  const { addAccount, updateAccount } = useApp();
  const [name, setName] = useState(editing?.name || '');
  const [type, setType] = useState(editing?.type || 'bank');
  const [balance, setBalance] = useState(editing ? editing.balance : '');
  const [color, setColor] = useState(editing?.color || COLORS[0]);

  React.useEffect(() => {
    if (open) {
      setName(editing?.name || '');
      setType(editing?.type || 'bank');
      setBalance(editing ? editing.balance : '');
      setColor(editing?.color || COLORS[0]);
    }
  }, [open, editing]);

  const canSubmit = name.trim() && balance !== '' && !Number.isNaN(Number(balance));

  const submit = () => {
    if (!canSubmit) return;
    if (editing) updateAccount(editing.id, { name: name.trim(), type, balance: Number(balance), color });
    else addAccount({ name: name.trim(), type, balance: Number(balance), opening: Number(balance), color });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'تعديل الحساب' : 'حساب جديد'} icon="acc">
      <div className="m-body">
        <div className="f-grp">
          <label className="f-lbl">اسم الحساب</label>
          <input className="f-in" type="text" placeholder="مثال: CIH Bank" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="f-grp">
          <label className="f-lbl">نوع الحساب</label>
          <div className="acc-type-grid">
            {ACCOUNT_TYPES.map((t) => (
              <div key={t.value} className={'at-tile' + (type === t.value ? ' on' : '')} onClick={() => setType(t.value)}>
                <div className="at-ico"><Icon name={t.icon} size={20} /></div>
                <div className="at-lbl">{t.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="f-grp">
          <label className="f-lbl">الرصيد الحالي (MAD)</label>
          <input className="f-in" type="number" step="0.1" placeholder="0.00" value={balance} onChange={(e) => setBalance(e.target.value)} />
        </div>
        <div className="f-grp">
          <label className="f-lbl">اللون المميز</label>
          <div className="color-row">
            {COLORS.map((c) => (
              <div key={c} className={'c-dot' + (color === c ? ' on' : '')} style={{ background: c }} onClick={() => setColor(c)} />
            ))}
          </div>
        </div>
        <button type="button" className="submit-btn" disabled={!canSubmit} onClick={submit}>// {editing ? 'حفظ التعديلات' : 'إنشاء الحساب'} //</button>
      </div>
    </Modal>
  );
}

export default function Accounts() {
  const { accounts, deleteAccount, totalWealth } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const openNew = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (a) => { setEditing(a); setModalOpen(true); };

  const maxBal = Math.max(...accounts.map((a) => Math.abs(a.balance)), 1);

  return (
    <div className="view active">
      <div className="pg-head">
        <div>
          <div className="pg-title">إدارة <em>الحسابات</em></div>
          <div className="pg-sub">// ACCOUNT MANAGEMENT // {accounts.length} ACCOUNTS ACTIVE</div>
        </div>
        <div className="pg-stamp">إجمالي الثروة<br /><span style={{ color: 'var(--gold)', fontFamily: 'var(--mono)', fontSize: '1rem' }}>{fmtMAD(totalWealth)} MAD</span></div>
      </div>

      <div className="acc-grid">
        {accounts.map((a) => (
          <div className="acc-card" key={a.id}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: a.color }} />
            <div className="acc-card-head">
              <div>
                <div className="acc-card-name">{a.name}</div>
                <div className="acc-card-type" style={{ borderColor: `${a.color}44`, color: a.color }}>
                  <Icon name={ACCOUNT_ICON[a.type]} size={11} style={{ verticalAlign: '-2px', marginLeft: 3 }} />
                  {ACCOUNT_TYPE_LABEL[a.type]}
                </div>
              </div>
              <div className="acc-card-actions">
                <button type="button" className="ico-btn edit" onClick={() => openEdit(a)}><Icon name="edit" size={13} /></button>
                <button type="button" className="ico-btn del" onClick={() => deleteAccount(a.id)}><Icon name="del" size={13} /></button>
              </div>
            </div>
            <div className="acc-bal-row">
              <span className="acc-bal-val" style={{ color: a.color }}>{fmtMAD(a.balance)}</span>
              <span className="acc-bal-cur">MAD</span>
            </div>
            <div className="acc-stats">
              <div className="acc-stat">
                <div className="acc-stat-lbl">دخل</div>
                <div className="acc-stat-val income">{fmtMAD(a.totalIncome || 0)}</div>
              </div>
              <div className="acc-stat">
                <div className="acc-stat-lbl">مصروف</div>
                <div className="acc-stat-val expense">{fmtMAD(a.totalExpense || 0)}</div>
              </div>
            </div>
            <div className="acc-prog-lbl">{a.txCount || 0} عملية مسجلة</div>
            <div className="acc-prog-track">
              <div className="acc-prog-fill" style={{ width: `${Math.max(4, (Math.abs(a.balance) / maxBal) * 100)}%`, background: a.color }} />
            </div>
          </div>
        ))}
        <div className="acc-add-card" onClick={openNew}>
          <div className="acc-add-ico">+</div>
          <div className="acc-add-lbl">إضافة حساب جديد</div>
        </div>
      </div>

      <AccountModal open={modalOpen} onClose={() => setModalOpen(false)} editing={editing} />
    </div>
  );
}
