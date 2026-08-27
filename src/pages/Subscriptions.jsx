import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../icons/IconSprite';
import Modal from '../components/common/Modal';
import { fmtMAD } from '../utils/format';

function AddSubModal({ open, onClose }) {
  const { addSubscription, categories, today } = useApp();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [day, setDay] = useState(1);
  const [categoryId, setCategoryId] = useState(3);

  const canSubmit = description.trim() && Number(amount) > 0 && day >= 1 && day <= 28;

  const submit = () => {
    if (!canSubmit) return;
    let next = new Date(today.getFullYear(), today.getMonth(), Number(day));
    if (next < today) next = new Date(today.getFullYear(), today.getMonth() + 1, Number(day));
    const daysLeft = Math.round((next - today) / 86400000);
    addSubscription({
      description: description.trim(), amount: Number(amount), day: Number(day),
      categoryId, frequency: 'monthly', color: '#b388ff', nextDate: next, daysLeft,
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="اشتراك جديد" icon="sub">
      <div className="m-body">
        <div className="f-grp">
          <label className="f-lbl">اسم الاشتراك</label>
          <input className="f-in" type="text" placeholder="مثال: Netflix" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="f-row">
          <div className="f-grp">
            <label className="f-lbl">المبلغ الشهري (MAD)</label>
            <input className="f-in" type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
          <div className="f-grp">
            <label className="f-lbl">يوم الخصم من الشهر</label>
            <input className="f-in" type="number" min="1" max="28" value={day} onChange={(e) => setDay(e.target.value)} />
          </div>
        </div>
        <div className="f-grp">
          <label className="f-lbl">التصنيف</label>
          <select className="f-sel" value={categoryId} onChange={(e) => setCategoryId(Number(e.target.value))}>
            {categories.filter((c) => !c.isIncome).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <button type="button" className="submit-btn" disabled={!canSubmit} onClick={submit}>// إضافة الاشتراك //</button>
      </div>
    </Modal>
  );
}

export default function Subscriptions() {
  const { subscriptions, deleteSubscription } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const active = subscriptions.filter((s) => s.active);
  const monthlyTotal = active.reduce((s, x) => s + x.amount, 0);

  return (
    <div className="view active">
      <div className="pg-head">
        <div>
          <div className="pg-title">الاشتراكات <em>والفواتير</em></div>
          <div className="pg-sub">// RECURRING PAYMENTS MODULE // {active.length} ACTIVE</div>
        </div>
      </div>

      <div className="sub-header-bar">
        <div>
          <div className="sub-total-label">// إجمالي الاشتراكات الشهرية</div>
          <div className="sub-total-val">{fmtMAD(monthlyTotal)} MAD</div>
        </div>
        <div style={{ fontFamily: 'var(--mono)', fontSize: '0.68rem', color: 'var(--t3)', textAlign: 'left' }}>
          يعادل <b style={{ color: 'var(--purple)' }}>{fmtMAD(monthlyTotal * 12)}</b> MAD سنوياً
        </div>
      </div>

      <div className="sub-grid">
        {active.map((s) => (
          <div className="sub-card" key={s.id}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: s.color }} />
            <div className="sub-card-head">
              <div className="sub-card-ico" style={{ color: s.color, borderColor: `${s.color}44` }}><Icon name="sub" size={18} /></div>
              <button type="button" className="ico-btn del" onClick={() => deleteSubscription(s.id)}><Icon name="del" size={12} /></button>
            </div>
            <div className="sub-card-name">{s.description}</div>
            <div className="sub-card-cat" style={{ marginBottom: 10 }}>اشتراك شهري متكرر</div>
            <div className="sub-amt" style={{ color: s.color }}>{fmtMAD(s.amount)} MAD</div>
            <div className="sub-countdown">
              <span className="sub-countdown-num" style={{ color: s.daysLeft <= 3 ? 'var(--red)' : 'var(--t1)' }}>{s.daysLeft}</span>
              <span className="sub-countdown-lbl">{s.daysLeft === 1 ? 'يوم متبقي حتى التجديد' : 'يوم متبقي حتى التجديد'}</span>
            </div>
            <div className="sub-freq">يتجدد يوم {s.day} من كل شهر</div>
          </div>
        ))}
        <div className="sub-add-card" onClick={() => setModalOpen(true)}>
          <div className="acc-add-ico">+</div>
          <div className="acc-add-lbl">إضافة اشتراك</div>
        </div>
      </div>

      <AddSubModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
