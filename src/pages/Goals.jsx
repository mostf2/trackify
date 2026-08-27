import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../icons/IconSprite';
import Modal from '../components/common/Modal';
import { fmtMAD, fmtPct } from '../utils/format';

const GOAL_COLORS = ['#00e676', '#00d4ff', '#ffab00', '#b388ff', '#ff3d5a'];

function AddGoalModal({ open, onClose }) {
  const { addGoal, today } = useApp();
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [current, setCurrent] = useState('');
  const [color, setColor] = useState(GOAL_COLORS[0]);

  const canSubmit = name.trim() && Number(target) > 0;

  const submit = () => {
    if (!canSubmit) return;
    addGoal({
      name: name.trim(), target: Number(target), current: Number(current) || 0,
      color, categoryLabel: 'هدف مخصص', deadline: new Date(today.getFullYear(), today.getMonth() + 6, 1),
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="هدف مالي جديد" icon="goal">
      <div className="m-body">
        <div className="f-grp">
          <label className="f-lbl">اسم الهدف</label>
          <input className="f-in" type="text" placeholder="مثال: شراء دراجة نارية" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="f-row">
          <div className="f-grp">
            <label className="f-lbl">المبلغ المستهدف</label>
            <input className="f-in" type="number" min="0" value={target} onChange={(e) => setTarget(e.target.value)} />
          </div>
          <div className="f-grp">
            <label className="f-lbl">المبلغ الحالي المدّخر</label>
            <input className="f-in" type="number" min="0" value={current} onChange={(e) => setCurrent(e.target.value)} />
          </div>
        </div>
        <div className="f-grp">
          <label className="f-lbl">اللون المميز</label>
          <div className="color-row">
            {GOAL_COLORS.map((c) => <div key={c} className={'c-dot' + (color === c ? ' on' : '')} style={{ background: c }} onClick={() => setColor(c)} />)}
          </div>
        </div>
        <button type="button" className="submit-btn" disabled={!canSubmit} onClick={submit}>// إنشاء الهدف //</button>
      </div>
    </Modal>
  );
}

function ContributeModal({ open, onClose, goal }) {
  const { contributeToGoal } = useApp();
  const [amount, setAmount] = useState('');
  const canSubmit = Number(amount) > 0;
  const submit = () => {
    if (!canSubmit || !goal) return;
    contributeToGoal(goal.id, Number(amount));
    setAmount('');
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title={`إضافة مبلغ — ${goal?.name || ''}`} icon="plus">
      <div className="m-body">
        <div className="f-grp">
          <label className="f-lbl">المبلغ (MAD)</label>
          <input className="f-in" type="number" min="0" autoFocus value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>
        <button type="button" className="submit-btn" disabled={!canSubmit} onClick={submit}>// إضافة //</button>
      </div>
    </Modal>
  );
}

export default function Goals() {
  const { goals, deleteGoal } = useApp();
  const [addOpen, setAddOpen] = useState(false);
  const [contribGoal, setContribGoal] = useState(null);

  return (
    <div className="view active">
      <div className="pg-head">
        <div>
          <div className="pg-title">الأهداف <em>المالية</em></div>
          <div className="pg-sub">// FINANCIAL GOALS TRACKER // {goals.length} ACTIVE</div>
        </div>
      </div>

      <div className="goals-grid">
        {goals.map((g) => {
          const pct = Math.min(100, (g.current / g.target) * 100);
          return (
            <div className="goal-card" key={g.id}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: g.color }} />
              <div className="goal-head">
                <div>
                  <div className="goal-name">{g.name}</div>
                  <div className="goal-cat">{g.categoryLabel}</div>
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                  <div className="goal-icon" style={{ color: g.color, borderColor: `${g.color}44` }}><Icon name="goal" size={18} /></div>
                </div>
              </div>
              <div className="goal-amounts">
                <span className="goal-current" style={{ color: g.color }}>{fmtMAD(g.current)}</span>
                <span className="goal-sep">/</span>
                <span className="goal-target">{fmtMAD(g.target)} MAD</span>
              </div>
              <div className="goal-track">
                <div className="goal-fill" style={{ width: `${pct}%`, background: g.color }} />
              </div>
              <div className="goal-stats">
                <span className="goal-pct" style={{ color: g.color }}>{fmtPct(pct)}</span>
                <span>باقي {fmtMAD(g.target - g.current)} MAD</span>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <button type="button" className="submit-btn" style={{ flex: 1, padding: 8, fontSize: '0.7rem' }} onClick={() => setContribGoal(g)}>// إضافة مبلغ</button>
                <button type="button" className="ico-btn del" onClick={() => deleteGoal(g.id)}><Icon name="del" size={13} /></button>
              </div>
            </div>
          );
        })}
        <div className="goal-add-card" onClick={() => setAddOpen(true)}>
          <div className="acc-add-ico">+</div>
          <div className="acc-add-lbl">إضافة هدف جديد</div>
        </div>
      </div>

      <AddGoalModal open={addOpen} onClose={() => setAddOpen(false)} />
      <ContributeModal open={!!contribGoal} onClose={() => setContribGoal(null)} goal={contribGoal} />
    </div>
  );
}
