import React, { useEffect, useState } from 'react';
import { Download, Plus, Receipt, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { InvoiceCustomItem, InvoiceFoodItem } from '../../types';
import { EventSelector } from '../ui';

export const AdminInvoiceView: React.FC = () => {
  const {
    events,
    selectedEventId,
    setSelectedEventId,
    adminEventMeta,
    positionRates,
    invoices,
    saveOrCreateInvoice,
    markInvoiceExported,
    showToast,
  } = useApp();

  const currentEvent = events.find((e) => e.id === selectedEventId) || events[0];
  const meta = adminEventMeta.find((m) => m.eventId === selectedEventId);
  const savedInvoice = invoices.find((i) => i.eventId === selectedEventId);

  const [clientName, setClientName] = useState(savedInvoice?.clientName || meta?.clientName || '');
  const [clientState, setClientState] = useState<'Kerala' | 'Outside Kerala'>(
    savedInvoice?.clientState || meta?.clientState || 'Kerala'
  );
  const [includeFood, setIncludeFood] = useState(
    savedInvoice?.includeFood ?? meta?.hasFoodPackage ?? false
  );
  const [foodItems, setFoodItems] = useState<InvoiceFoodItem[]>(
    savedInvoice?.foodItems || meta?.foodItems || []
  );
  const [customItems, setCustomItems] = useState<InvoiceCustomItem[]>(
    savedInvoice?.customItems || []
  );

  // New custom line inputs
  const [customDesc, setCustomDesc] = useState('');
  const [customQty, setCustomQty] = useState('1');
  const [customRate, setCustomRate] = useState('');

  // New food item inputs
  const [foodCat, setFoodCat] = useState<InvoiceFoodItem['category']>('Rice Type');
  const [foodName, setFoodName] = useState('');
  const [foodQty, setFoodQty] = useState(String(meta?.guestCount || 100));
  const [foodRate, setFoodRate] = useState('');

  useEffect(() => {
    const inv = invoices.find((i) => i.eventId === selectedEventId);
    const m = adminEventMeta.find((x) => x.eventId === selectedEventId);
    setClientName(inv?.clientName || m?.clientName || '');
    setClientState(inv?.clientState || m?.clientState || 'Kerala');
    setIncludeFood(inv?.includeFood ?? m?.hasFoodPackage ?? false);
    setFoodItems(inv?.foodItems || m?.foodItems || []);
    setCustomItems(inv?.customItems || []);
  }, [selectedEventId, invoices, adminEventMeta]);

  const billingFor = (pos: 'Staff' | 'Counter Captain' | 'Captain' | 'Supervisor') =>
    positionRates.find((r) => r.position === pos)?.billingRate ?? 500;

  const manpowerLines = meta
    ? [
        { label: 'Staff', count: meta.seats.staff.confirmed, rate: billingFor('Staff') },
        {
          label: 'Counter Captain',
          count: meta.seats.counterCaptain.confirmed,
          rate: billingFor('Counter Captain'),
        },
        {
          label: 'Captain',
          count: meta.seats.reservedCaptain.confirmed,
          rate: billingFor('Captain'),
        },
        { label: 'Supervisor', count: meta.seats.supervisor.confirmed, rate: billingFor('Supervisor') },
      ].filter((l) => l.count > 0)
    : [];

  const manpowerTotal = manpowerLines.reduce((s, l) => s + l.count * l.rate, 0);
  const foodTotal = includeFood ? foodItems.reduce((s, f) => s + f.quantity * f.rate, 0) : 0;
  const customTotal = customItems.reduce((s, c) => s + c.quantity * c.rate, 0);
  const taxableValue = manpowerTotal + foodTotal + customTotal;

  const cgst = clientState === 'Kerala' ? Math.round(taxableValue * 0.09) : 0;
  const sgst = clientState === 'Kerala' ? Math.round(taxableValue * 0.09) : 0;
  const igst = clientState === 'Outside Kerala' ? Math.round(taxableValue * 0.18) : 0;
  const grandTotal = taxableValue + cgst + sgst + igst;

  const handleAddCustom = () => {
    if (!customDesc.trim() || !customRate) return;
    setCustomItems((prev) => [
      ...prev,
      {
        id: `ci-${Date.now()}`,
        description: customDesc.trim(),
        quantity: Math.max(1, Number(customQty) || 1),
        rate: Math.max(0, Number(customRate) || 0),
      },
    ]);
    setCustomDesc('');
    setCustomQty('1');
    setCustomRate('');
  };

  const handleAddFood = () => {
    if (!foodName.trim() || !foodRate) return;
    setFoodItems((prev) => [
      ...prev,
      {
        id: `fd-${Date.now()}`,
        category: foodCat,
        itemName: foodName.trim(),
        quantity: Math.max(1, Number(foodQty) || 1),
        rate: Math.max(0, Number(foodRate) || 0),
      },
    ]);
    setFoodName('');
    setFoodRate('');
  };

  const handleSave = () => {
    saveOrCreateInvoice({
      eventId: selectedEventId,
      clientName,
      clientState,
      includeFood,
      foodItems,
      customItems,
    });
  };

  const handleExport = () => {
    const saved = saveOrCreateInvoice({
      eventId: selectedEventId,
      clientName,
      clientState,
      includeFood,
      foodItems,
      customItems,
    });
    markInvoiceExported(saved.id);

    const lines: string[] = [
      `Crewvo Client Invoice,${saved.invoiceNumber}`,
      `Event,${currentEvent.title}`,
      `Date,${currentEvent.dateLabel}`,
      `Client,${clientName}`,
      `GST State,${clientState}`,
      '',
      'Section,Item,Qty,Rate,Amount',
      ...manpowerLines.map((l) => `Manpower,${l.label},${l.count},${l.rate},${l.count * l.rate}`),
      ...(includeFood
        ? foodItems.map((f) => `Food (${f.category}),${f.itemName},${f.quantity},${f.rate},${f.quantity * f.rate}`)
        : []),
      ...customItems.map((c) => `Custom,${c.description},${c.quantity},${c.rate},${c.quantity * c.rate}`),
      '',
      `Taxable Value,,,,${taxableValue}`,
      ...(clientState === 'Kerala'
        ? [`CGST (9%),,,,${cgst}`, `SGST (9%),,,,${sgst}`]
        : [`IGST (18%),,,,${igst}`]),
      `Grand Total,,,,${grandTotal}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${saved.invoiceNumber}_${currentEvent.title.replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Invoice exported', `${saved.invoiceNumber} downloaded.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/12">
        <div>
          <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
            Invoice
          </h1>
          <p className="text-sm font-normal text-[#5E5B4C] mt-2 leading-relaxed">
            Manpower lines from billing rates, food items only if the client bought food, custom line items, and Kerala CGST/SGST or IGST.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start">
          <button type="button" onClick={handleSave} className="cv-btn cv-btn--secondary">
            Save Invoice
          </button>
          <button type="button" onClick={handleExport} className="cv-btn cv-btn--primary">
            <Download className="w-4 h-4" />
            <span>Export Invoice</span>
          </button>
        </div>
      </div>

      <EventSelector
        events={events}
        selectedEventId={selectedEventId}
        onChange={setSelectedEventId}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          {/* Client & GST State */}
          <div className="cv-card p-5 space-y-4">
            <div className="flex items-center gap-2 text-base font-semibold text-black">
              <Receipt className="w-4 h-4 text-[#2E45FF]" />
              <span>Client &amp; GST Configuration</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="cv-field__label">Client Name</label>
                <div className="cv-input-wrap">
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="cv-input"
                  />
                </div>
              </div>
              <div>
                <label className="cv-field__label">Client Location (GST Rule)</label>
                <div className="cv-segmented cv-segmented--compact grid-cols-2">
                  {(['Kerala', 'Outside Kerala'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setClientState(st)}
                      className={`cv-segmented__item ${
                        clientState === st ? 'bg-[#2E45FF] text-[#F3F1DC] is-active' : ''
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <label className="cv-choice">
              <input
                type="checkbox"
                checked={includeFood}
                onChange={(e) => setIncludeFood(e.target.checked)}
                className="cv-choice__input"
              />
              <span className="cv-checkbox__box" aria-hidden="true">
                {includeFood && '✓'}
              </span>
              <span className="text-sm font-medium text-black">
                Client purchased Food (show food lines on invoice)
              </span>
            </label>
          </div>

          {/* Manpower Billing Lines */}
          <div className="cv-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-black/10 flex items-center justify-between">
              <span className="font-semibold text-sm text-black">Manpower Lines (Billing Rates)</span>
              <span className="text-xs font-semibold text-[#2E45FF] tabular-nums">
                ₹{manpowerTotal.toLocaleString()}
              </span>
            </div>
            <div className="divide-y divide-black/10 text-xs">
              {manpowerLines.map((l) => (
                <div key={l.label} className="px-5 py-3 flex items-center justify-between tabular-nums">
                  <span className="font-medium text-black">
                    {l.label} ({l.count} × ₹{l.rate})
                  </span>
                  <span className="font-semibold text-black">
                    ₹{(l.count * l.rate).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Food Lines (Only if client bought food) */}
          {includeFood && (
            <div className="cv-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-black">
                  Food Lines (Rice, Bread, Welcome Drink, Side Dish)
                </span>
                <span className="text-xs font-semibold text-[#2E45FF] tabular-nums">
                  ₹{foodTotal.toLocaleString()}
                </span>
              </div>

              {foodItems.length > 0 && (
                <div className="divide-y divide-black/10 text-xs border border-black/10 rounded-[12px]">
                  {foodItems.map((f) => (
                    <div key={f.id} className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <span className="font-semibold text-black">{f.itemName}</span>
                        <span className="text-[#5E5B4C] ml-1.5">
                          ({f.category}) · {f.quantity} × ₹{f.rate}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold tabular-nums">
                          ₹{(f.quantity * f.rate).toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => setFoodItems((prev) => prev.filter((x) => x.id !== f.id))}
                          aria-label="Remove food item"
                          className="text-[#9B2C2C] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="cv-input-wrap">
                  <select
                    value={foodCat}
                    onChange={(e) => setFoodCat(e.target.value as InvoiceFoodItem['category'])}
                    className="cv-select text-xs"
                  >
                    {(['Rice Type', 'Bread Type', 'Welcome Drink', 'Side Dish'] as const).map((c) => (
                      <option key={c} value={c} className="bg-[#F3F1DC] text-black">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="cv-input-wrap">
                  <input
                    type="text"
                    value={foodName}
                    onChange={(e) => setFoodName(e.target.value)}
                    placeholder="Item name"
                    className="cv-input text-xs"
                  />
                </div>
                <div className="cv-input-wrap">
                  <input
                    type="number"
                    min={1}
                    value={foodQty}
                    onChange={(e) => setFoodQty(e.target.value)}
                    placeholder="Qty"
                    className="cv-input text-xs tabular-nums"
                  />
                </div>
                <div className="flex gap-1.5">
                  <div className="cv-input-wrap flex-1">
                    <input
                      type="number"
                      min={0}
                      value={foodRate}
                      onChange={(e) => setFoodRate(e.target.value)}
                      placeholder="Rate ₹"
                      className="cv-input text-xs tabular-nums"
                    />
                  </div>
                  <button type="button" onClick={handleAddFood} className="cv-icon-btn" aria-label="Add food item">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Custom Line Items (Decoration / Extra Food / Setup) */}
          <div className="cv-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-black">
                Custom Line Items (Decoration, Setup, Extras)
              </span>
              <span className="text-xs font-semibold text-[#2E45FF] tabular-nums">
                ₹{customTotal.toLocaleString()}
              </span>
            </div>

            {customItems.length > 0 && (
              <div className="divide-y divide-black/10 text-xs border border-black/10 rounded-[12px]">
                {customItems.map((c) => (
                  <div key={c.id} className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-black">{c.description}</span>
                      <span className="text-[#5E5B4C] ml-1.5">
                        · {c.quantity} × ₹{c.rate}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold tabular-nums">
                        ₹{(c.quantity * c.rate).toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCustomItems((prev) => prev.filter((x) => x.id !== c.id))}
                        aria-label="Remove custom item"
                        className="text-[#9B2C2C] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <div className="cv-input-wrap sm:col-span-2">
                <input
                  type="text"
                  value={customDesc}
                  onChange={(e) => setCustomDesc(e.target.value)}
                  placeholder="e.g. Floral Stage Decoration"
                  className="cv-input text-xs"
                />
              </div>
              <div className="cv-input-wrap">
                <input
                  type="number"
                  min={1}
                  value={customQty}
                  onChange={(e) => setCustomQty(e.target.value)}
                  placeholder="Qty"
                  className="cv-input text-xs tabular-nums"
                />
              </div>
              <div className="flex gap-1.5">
                <div className="cv-input-wrap flex-1">
                  <input
                    type="number"
                    min={0}
                    value={customRate}
                    onChange={(e) => setCustomRate(e.target.value)}
                    placeholder="Rate ₹"
                    className="cv-input text-xs tabular-nums"
                  />
                </div>
                <button type="button" onClick={handleAddCustom} className="cv-icon-btn" aria-label="Add custom item">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Invoice Totals Sidebar */}
        <aside className="lg:col-span-5 cv-earnings-card p-6 space-y-4 lg:sticky lg:top-24">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#F3F1DC]/70">
              {savedInvoice?.invoiceNumber || 'Draft Client Invoice'}
            </div>
            <h2 className="text-2xl font-semibold text-[#F3F1DC] mt-1">
              {clientName || currentEvent.title}
            </h2>
            <p className="text-xs text-[#F3F1DC]/70 mt-0.5">{currentEvent.title}</p>
          </div>

          <div className="divide-y divide-[#F3F1DC]/15 text-sm">
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-[#F3F1DC]/75">Manpower</span>
              <span className="font-semibold text-[#F3F1DC] tabular-nums">
                ₹{manpowerTotal.toLocaleString()}
              </span>
            </div>
            {includeFood && (
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#F3F1DC]/75">Food Items</span>
                <span className="font-semibold text-[#F3F1DC] tabular-nums">
                  ₹{foodTotal.toLocaleString()}
                </span>
              </div>
            )}
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-[#F3F1DC]/75">Custom Items</span>
              <span className="font-semibold text-[#F3F1DC] tabular-nums">
                ₹{customTotal.toLocaleString()}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between font-semibold">
              <span className="text-[#F3F1DC]">Taxable Value</span>
              <span className="text-[#F3F1DC] tabular-nums">₹{taxableValue.toLocaleString()}</span>
            </div>

            {clientState === 'Kerala' ? (
              <>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-[#F3F1DC]/75">CGST (9%)</span>
                  <span className="font-semibold text-[#F3F1DC] tabular-nums">
                    ₹{cgst.toLocaleString()}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-[#F3F1DC]/75">SGST (9%)</span>
                  <span className="font-semibold text-[#F3F1DC] tabular-nums">
                    ₹{sgst.toLocaleString()}
                  </span>
                </div>
              </>
            ) : (
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#F3F1DC]/75">IGST (18%)</span>
                <span className="font-semibold text-[#F3F1DC] tabular-nums">
                  ₹{igst.toLocaleString()}
                </span>
              </div>
            )}
          </div>

          <div className="rounded-[12px] p-4 bg-[#2E45FF] flex items-center justify-between">
            <span className="text-xs font-medium text-[#F3F1DC]">Invoice Total</span>
            <span className="text-3xl font-semibold text-[#F3F1DC] tabular-nums leading-none">
              ₹{grandTotal.toLocaleString()}
            </span>
          </div>

          <p className="text-xs text-[#F3F1DC]/70 text-center">
            GST rates (CGST 9% + SGST 9% inside Kerala, IGST outside Kerala) to be confirmed with a CA.
          </p>
        </aside>
      </div>
    </div>
  );
};
