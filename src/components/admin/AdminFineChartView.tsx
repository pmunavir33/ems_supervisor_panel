import React, { useState } from 'react';
import { Edit3, Plus, Power, Receipt } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FineChartEntry } from '../../types';
import { ModalDialog, StatusChip } from '../ui';

export const AdminFineChartView: React.FC = () => {
  const { fineChart, addFineChartEntry, updateFineChartEntry, toggleFineChartActive } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FineChartEntry | null>(null);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  const openAdd = () => {
    setEditing(null);
    setTitle('');
    setAmount('');
    setDescription('');
    setModalOpen(true);
  };

  const openEdit = (entry: FineChartEntry) => {
    setEditing(entry);
    setTitle(entry.title);
    setAmount(String(entry.amount));
    setDescription(entry.description);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      updateFineChartEntry(editing.id, {
        title: title.trim(),
        amount: Math.max(0, Number(amount) || 0),
        description: description.trim(),
      });
    } else {
      addFineChartEntry({
        title,
        amount: Number(amount) || 0,
        description,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/12">
        <div>
          <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
            Fine chart
          </h1>
          <p className="text-sm font-normal text-[#5E5B4C] mt-2 leading-relaxed">
            Add, edit, enable, and disable fine types and amounts. Supervisors can only apply active entries on event day.
          </p>
        </div>

        <button type="button" onClick={openAdd} className="cv-btn cv-btn--primary self-start">
          <Plus className="w-4 h-4" />
          <span>Add Fine Type</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fineChart.map((entry) => (
          <div key={entry.id} className="cv-card p-5 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-[12px] bg-[#2E45FF]/12 text-[#2E45FF] flex items-center justify-center shrink-0">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-semibold text-base text-black">{entry.title}</h2>
                  <p className="text-xs text-[#5E5B4C] mt-1 leading-relaxed">{entry.description}</p>
                </div>
              </div>
              <StatusChip variant={entry.active ? 'on-site' : 'no-team'}>
                {entry.active ? 'Active' : 'Disabled'}
              </StatusChip>
            </div>

            <div className="pt-3 border-t border-black/10 flex items-center justify-between gap-3">
              <div className="text-2xl font-semibold text-black tabular-nums">₹{entry.amount}</div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(entry)}
                  className="cv-btn cv-btn--secondary cv-btn--sm"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleFineChartActive(entry.id)}
                  className={`cv-btn cv-btn--sm ${
                    entry.active ? 'cv-btn--error' : 'cv-btn--primary'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>{entry.active ? 'Disable' : 'Enable'}</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Fine Entry' : 'Add Fine Entry'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="cv-field__label">Fine Type Title</label>
            <div className="cv-input-wrap">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Late arrival"
                className="cv-input"
              />
            </div>
          </div>
          <div>
            <label className="cv-field__label">Amount (₹)</label>
            <div className="cv-input-wrap">
              <input
                type="number"
                min={0}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 50"
                className="cv-input font-semibold tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="cv-field__label">Description / Policy Note</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="When should Supervisors apply this fine?"
              className="cv-textarea"
            />
          </div>
          <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
            {editing ? 'Save Changes' : 'Add Fine Entry'}
          </button>
        </form>
      </ModalDialog>
    </div>
  );
};
