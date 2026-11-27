import React, { useState } from 'react';
import { AlertTriangle, Check, KeyRound, UserPlus, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EmptyState, ModalDialog, StatusChip } from '../ui';

export const AdminShortageView: React.FC = () => {
  const {
    reports,
    tempCredentials,
    approveShortageRequest,
    rejectShortageRequest,
    assignOutsidePersonToTempId,
    showToast,
  } = useApp();

  const shortageRequests = reports.filter((r) => r.type === 'Shortage');

  const [approveModalReqId, setApproveModalReqId] = useState<string | null>(null);
  const [approveCount, setApproveCount] = useState('2');

  const [assignCredId, setAssignCredId] = useState<string | null>(null);
  const [personName, setPersonName] = useState('');
  const [personPhone, setPersonPhone] = useState('');
  const [personIdProof, setPersonIdProof] = useState('');
  const [personPhoto, setPersonPhoto] = useState('');

  const activeApproveReq = shortageRequests.find((r) => r.id === approveModalReqId);

  const handleConfirmApprove = (e: React.FormEvent) => {
    e.preventDefault();
    if (!approveModalReqId) return;
    approveShortageRequest(approveModalReqId, Math.max(1, Number(approveCount) || 1));
    setApproveModalReqId(null);
  };

  const handleAssignOutsidePerson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignCredId) return;
    const res = assignOutsidePersonToTempId(assignCredId, {
      name: personName,
      phone: personPhone,
      idProof: personIdProof || 'Temp_ID_Proof.jpg',
      photo: personPhoto || undefined,
    });
    if (!res.ok && res.error) {
      showToast('Limit reached', res.error, 'error');
      return;
    }
    setAssignCredId(null);
    setPersonName('');
    setPersonPhone('');
    setPersonIdProof('');
    setPersonPhoto('');
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-black/12">
        <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
          Shortage
        </h1>
        <p className="text-sm font-normal text-[#5E5B4C] mt-2 leading-relaxed">
          Approve Supervisor shortage requests with exact temporary ID counts. Approved IDs &amp; temporary passwords appear immediately in Supervisor&apos;s Shortage section.
        </p>
      </div>

      {shortageRequests.length === 0 ? (
        <EmptyState
          icon={<AlertTriangle className="w-6 h-6" />}
          title="No shortage requests"
          description="Supervisor shortage requests will appear here for approval."
        />
      ) : (
        <div className="space-y-4">
          {shortageRequests.map((req) => {
            const reqCreds = tempCredentials.filter((c) => c.shortageRequestId === req.id);
            const assignedCount = reqCreds.filter((c) => c.assignedPersonName).length;
            const approvedCap = req.approvedCount ?? reqCreds.length;

            return (
              <div key={req.id} className="cv-card p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-[#5E5B4C] tabular-nums">{req.code}</span>
                      <span>·</span>
                      <span className="font-medium text-black">
                        Requested by {req.requesterName || 'Supervisor'}
                      </span>
                      <span>·</span>
                      <span className="text-[#5E5B4C]">{req.createdAt}</span>
                    </div>
                    <h2 className="text-lg font-semibold text-black mt-1">
                      {req.eventTitle} — {req.summary}
                    </h2>
                    <p className="text-xs text-[#5E5B4C] mt-1">{req.details}</p>
                  </div>

                  <StatusChip
                    variant={
                      req.status === 'Approved'
                        ? 'approved'
                        : req.status === 'Rejected'
                        ? 'rejected'
                        : 'pending'
                    }
                  >
                    {req.status}
                  </StatusChip>
                </div>

                {req.status === 'Pending' && (
                  <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-black/10">
                    <button
                      type="button"
                      onClick={() => {
                        setApproveModalReqId(req.id);
                        setApproveCount(String(req.countNeeded || 2));
                      }}
                      className="cv-btn cv-btn--primary cv-btn--sm"
                    >
                      <Check className="w-4 h-4" />
                      <span>Approve &amp; Generate Temp IDs</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => rejectShortageRequest(req.id, 'Closed by Admin')}
                      className="cv-btn cv-btn--error cv-btn--sm"
                    >
                      <X className="w-4 h-4" />
                      <span>Reject</span>
                    </button>
                  </div>
                )}

                {req.status === 'Approved' && (
                  <div className="rounded-[14px] border border-[#2E45FF]/25 bg-[#2E45FF]/8 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#2E45FF]">
                        <KeyRound className="w-4 h-4" />
                        <span>
                          Approved {approvedCap} Event-Only Temporary ID(s) · {assignedCount}/
                          {approvedCap} Outside Staff Registered
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {reqCreds.map((cred) => (
                        <div
                          key={cred.id}
                          className="bg-[#F3F1DC] rounded-[12px] border border-black/12 p-3 flex flex-col justify-between gap-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-sm text-black tabular-nums">
                              {cred.tempId}
                            </span>
                            <StatusChip variant={cred.closed ? 'no-team' : 'temp'}>
                              {cred.closed ? 'Closed' : `Pass: ${cred.tempPassword}`}
                            </StatusChip>
                          </div>

                          {cred.assignedPersonName ? (
                            <div className="text-xs text-[#5E5B4C] border-t border-black/10 pt-2">
                              <div className="font-semibold text-black">{cred.assignedPersonName}</div>
                              <div>
                                {cred.assignedPersonPhone} · {cred.assignedPersonIdProof}
                              </div>
                            </div>
                          ) : (
                            !cred.closed && (
                              <button
                                type="button"
                                onClick={() => setAssignCredId(cred.id)}
                                className="cv-btn cv-btn--secondary cv-btn--sm mt-1"
                              >
                                <UserPlus className="w-3.5 h-3.5" />
                                <span>Captain: Add Outside Person</span>
                              </button>
                            )
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Approve Count Modal */}
      <ModalDialog
        open={Boolean(approveModalReqId)}
        onClose={() => setApproveModalReqId(null)}
        title="Approve Temporary IDs"
        description={
          activeApproveReq
            ? `${activeApproveReq.eventTitle} · Requested ${activeApproveReq.countNeeded ?? 1} ID(s)`
            : undefined
        }
      >
        <form onSubmit={handleConfirmApprove} className="space-y-4">
          <div>
            <label className="cv-field__label">How many Temporary IDs to approve?</label>
            <div className="cv-input-wrap">
              <input
                type="number"
                min={1}
                max={50}
                required
                value={approveCount}
                onChange={(e) => setApproveCount(e.target.value)}
                className="cv-input font-semibold tabular-nums"
              />
            </div>
            <p className="text-xs text-[#5E5B4C] mt-1.5">
              Generated IDs &amp; passwords are valid for this event only and will show in the Supervisor&apos;s Shortage section.
            </p>
          </div>
          <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
            Generate Temp IDs &amp; Notify Supervisor
          </button>
        </form>
      </ModalDialog>

      {/* Captain Add Outside Person Modal */}
      <ModalDialog
        open={Boolean(assignCredId)}
        onClose={() => setAssignCredId(null)}
        title="Register Outside Person"
        description="Cannot exceed the Admin-approved Temporary ID count for this event."
      >
        <form onSubmit={handleAssignOutsidePerson} className="space-y-4">
          <div>
            <label className="cv-field__label">Full Name</label>
            <div className="cv-input-wrap">
              <input
                type="text"
                required
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                placeholder="Outside worker full name"
                className="cv-input"
              />
            </div>
          </div>
          <div>
            <label className="cv-field__label">Phone Number</label>
            <div className="cv-input-wrap">
              <input
                type="tel"
                required
                value={personPhone}
                onChange={(e) => setPersonPhone(e.target.value)}
                placeholder="+91 98470 00000"
                className="cv-input"
              />
            </div>
          </div>
          <div>
            <label className="cv-field__label">ID Proof Document</label>
            <div className="cv-input-wrap">
              <input
                type="file"
                onChange={(e) => setPersonIdProof(e.target.files?.[0]?.name || 'ID_Proof.jpg')}
                className="cv-input text-xs"
              />
            </div>
          </div>
          <div>
            <label className="cv-field__label">Photo</label>
            <div className="cv-input-wrap">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setPersonPhoto(URL.createObjectURL(file));
                }}
                className="cv-input text-xs"
              />
            </div>
          </div>
          <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
            Save Temporary Staff to Event
          </button>
        </form>
      </ModalDialog>
    </div>
  );
};
