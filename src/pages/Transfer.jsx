import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../icons/IconSprite';
import Panel from '../components/common/Panel';
import { fmtMAD } from '../utils/format';

export default function Transfer() {
  const { accounts, transfers, doTransfer } = useApp();
  const [fromId, setFromId] = useState(accounts[0]?.id);
  const [toId, setToId] = useState(accounts[1]?.id);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  const fromAcc = accounts.find((a) => a.id === fromId);
  const toAcc = accounts.find((a) => a.id === toId);
  const canSubmit = fromId && toId && fromId !== toId && Number(amount) > 0;

  const submit = () => {
    if (!canSubmit) return;
    doTransfer(fromId, toId, Number(amount), note.trim() || 'تحويل بين الحسابات');
    setAmount(''); setNote('');
  };

  const accById = (id) => accounts.find((a) => a.id === id);

  return (
    <div className="view active">
      <div className="pg-head">
        <div>
          <div className="pg-title">تحويل بين <em>الحسابات</em></div>
          <div className="pg-sub">// INTERNAL TRANSFER MODULE</div>
        </div>
      </div>

      <div className="g2">
        <Panel title="تحويل جديد" badge="TRANSFER">
          <div className="transfer-form">
            <div className="f-row">
              <div className="f-grp">
                <label className="f-lbl">من حساب</label>
                <select className="f-sel" value={fromId} onChange={(e) => setFromId(Number(e.target.value))}>
                  {accounts.map((a) => <option key={a.id} value={a.id}>{a.name} — {fmtMAD(a.balance)} MAD</option>)}
                </select>
              </div>
              <div className="f-grp">
                <label className="f-lbl">إلى حساب</label>
                <select className="f-sel" value={toId} onChange={(e) => setToId(Number(e.target.value))}>
                  {accounts.map((a) => <option key={a.id} value={a.id}>{a.name} — {fmtMAD(a.balance)} MAD</option>)}
                </select>
              </div>
            </div>

            <div className="transfer-arrow">
              <span style={{ color: fromAcc?.color }}>{fromAcc?.name}</span>
              &nbsp;⇄&nbsp;
              <span style={{ color: toAcc?.color }}>{toAcc?.name}</span>
            </div>

            {fromId === toId && (
              <div style={{ fontFamily: 'var(--mono)', fontSize: '0.7rem', color: 'var(--red)' }}>// اختر حسابين مختلفين</div>
            )}

            <div className="f-grp">
              <label className="f-lbl">المبلغ (MAD)</label>
              <input className="f-in" type="number" min="0" step="0.1" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div className="f-grp">
              <label className="f-lbl">ملاحظة (اختياري)</label>
              <input className="f-in" type="text" placeholder="مثال: تحويل ادخار شهري" value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
            <button type="button" className="submit-btn" disabled={!canSubmit} onClick={submit}>// تنفيذ التحويل //</button>
          </div>
        </Panel>

        <Panel title="سجل التحويلات" badge={`${transfers.length} تحويل`}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 420, overflowY: 'auto' }}>
            {transfers.length === 0 && <div className="empty-state">// لا توجد تحويلات سابقة //</div>}
            {transfers.map((t) => {
              const from = accById(t.fromAccountId);
              const to = accById(t.toAccountId);
              return (
                <div key={t.id} style={{ background: 'var(--card2)', border: '1px solid var(--b)', padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <div>
                    <div style={{ fontFamily: 'var(--ar)', fontSize: '0.8rem', color: 'var(--t1)', fontWeight: 600 }}>
                      <span style={{ color: from?.color }}>{from?.name}</span> <Icon name="transfer" size={11} style={{ verticalAlign: '-1px', margin: '0 4px' }} /> <span style={{ color: to?.color }}>{to?.name}</span>
                    </div>
                    <div style={{ fontFamily: 'var(--mono)', fontSize: '0.62rem', color: 'var(--t4)', marginTop: 3 }}>{t.note} — {t.date.toLocaleDateString('en-GB')}</div>
                  </div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: '0.95rem', color: 'var(--cyan)', fontWeight: 600 }}>{fmtMAD(t.amount)}</div>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>
    </div>
  );
}
