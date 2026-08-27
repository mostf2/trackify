import React, { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import { Icon } from '../../icons/IconSprite';
import { useApp } from '../../context/AppContext';
import { toISODate, parseISODate } from '../../utils/dates';

export default function AddTransactionModal({ open, onClose }) {
  const { categories, accounts, addTransaction, today } = useApp();
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(1);
  const [accountId, setAccountId] = useState(accounts[0]?.id || 1);
  const [date, setDate] = useState(toISODate(today));
  const [tags, setTags] = useState('');

  useEffect(() => {
    if (open) {
      setType('expense'); setAmount(''); setDescription('');
      setCategoryId(1); setAccountId(accounts[0]?.id || 1); setDate(toISODate(today)); setTags('');
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const visibleCats = categories.filter((c) => (type === 'income' ? c.isIncome : !c.isIncome));

  useEffect(() => {
    if (!visibleCats.find((c) => c.id === categoryId)) {
      setCategoryId(visibleCats[0]?.id);
    }
  }, [type]); // eslint-disable-line react-hooks/exhaustive-deps

  const canSubmit = Number(amount) > 0 && description.trim() && categoryId && accountId && date;

  const submit = () => {
    if (!canSubmit) return;
    addTransaction({
      type,
      amount: Number(amount),
      description: description.trim(),
      categoryId,
      accountId,
      date: parseISODate(date),
      tags: tags.split(/[,\s]+/).filter(Boolean).map((t) => (t.startsWith('#') ? t : `#${t}`)),
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="عملية جديدة" icon="plus">
      <div className="m-body">
        <div className="type-toggle">
          <button type="button" className={'type-btn income' + (type === 'income' ? ' on' : '')} onClick={() => setType('income')}>دخل</button>
          <button type="button" className={'type-btn expense' + (type === 'expense' ? ' on' : '')} onClick={() => setType('expense')}>مصروف</button>
        </div>

        <div className="f-row">
          <div className="f-grp">
            <label className="f-lbl">المبلغ (MAD)</label>
            <input className="f-in" type="number" min="0" step="0.1" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
          <div className="f-grp">
            <label className="f-lbl">التاريخ</label>
            <input className="f-in" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>

        <div className="f-grp">
          <label className="f-lbl">الوصف</label>
          <input className="f-in" type="text" placeholder="مثال: غداء عمل" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>

        <div className="f-grp">
          <label className="f-lbl">التصنيف</label>
          <div className="cat-mat">
            {visibleCats.map((c) => (
              <div key={c.id} className={'c-tile' + (categoryId === c.id ? ' on' : '')} onClick={() => setCategoryId(c.id)}>
                <div className="ci"><Icon name={c.icon} size={16} style={{ color: c.color }} /></div>
                <div className="cn">{c.name}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="f-row">
          <div className="f-grp">
            <label className="f-lbl">الحساب</label>
            <select className="f-sel" value={accountId} onChange={(e) => setAccountId(Number(e.target.value))}>
              {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
          <div className="f-grp">
            <label className="f-lbl">وسوم (اختياري)</label>
            <input className="f-in" type="text" placeholder="#ضروري #عمل" value={tags} onChange={(e) => setTags(e.target.value)} />
          </div>
        </div>

        <button type="button" className="submit-btn" disabled={!canSubmit} onClick={submit}>// حفظ العملية //</button>
      </div>
    </Modal>
  );
}
