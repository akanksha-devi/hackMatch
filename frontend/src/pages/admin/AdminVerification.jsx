import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import apiService from '../../services/apiService';
import { VerificationBadge } from '../../components/VerificationBadge';
import { ExperienceBadge } from '../../components/ExperienceBadge';
import { StatusBadge } from '../../components/StatusBadge';
import { Avatar } from '../../components/Avatar';
import { useTheme } from '../../context/ThemeContext';
import { SpatialPanel, SpatialModal, SpatialButton, SpatialTabs, SpatialInput, SpatialTextarea, SpatialCard } from '../../components/spatial';
import {
  BadgeCheck,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  Code2,
  Globe,
  School,
  User,
  Filter,
  Search,
  AlertCircle,
  Loader2,
  FileCheck,
  MessageSquare,
} from 'lucide-react';

const getSafeHref = (url) => {
  if (!url || typeof url !== 'string') return null;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : null;
  } catch {
    return null;
  }
};

export const AdminVerification = () => {
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';
  const { isSuperAdmin, collegeName } = useAuth();
  const [verifications, setVerifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [searchTerm, setSearchTerm] = useState('');

  // Review Modal State
  const [selectedVerification, setSelectedVerification] = useState(null);
  const [approvedLevel, setApprovedLevel] = useState('Intermediate');
  const [reviewNote, setReviewNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  useEffect(() => {
    loadVerifications();
  }, [statusFilter]);

  const loadVerifications = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'All') {
        params.status = statusFilter;
      }
      const res = await apiService.getAdminExperienceVerifications(params);
      if (res.success && res.verifications) {
        setVerifications(res.verifications);
      }
    } catch (err) {
      console.error('Error fetching verifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenReview = (verif) => {
    setSelectedVerification(verif);
    setApprovedLevel(verif.approvedLevel || verif.requestedLevel || 'Intermediate');
    setReviewNote(verif.reviewNote || '');
    setActionError('');
    setActionSuccess('');
  };

  const handleReviewAction = async (decisionStatus) => {
    if (!selectedVerification) return;
    setSubmitting(true);
    setActionError('');
    setActionSuccess('');

    try {
      const payload = {
        status: decisionStatus,
        reviewNote: reviewNote.trim(),
      };
      if (decisionStatus === 'Verified') {
        payload.approvedLevel = approvedLevel;
      }
      const res = await apiService.reviewExperienceVerification(selectedVerification._id, payload);

      setActionSuccess(res.message || `Verification ${decisionStatus.toLowerCase()} successfully!`);
      window.dispatchEvent(new CustomEvent('notification-refresh'));
      setTimeout(() => {
        setSelectedVerification(null);
        setReviewNote('');
        setActionSuccess('');
      }, 1200);

      await loadVerifications();
    } catch (err) {
      setActionError(err.response?.data?.message || `Failed to submit review`);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredVerifications = verifications.filter((v) => {
    const studentName = v.user?.name?.toLowerCase() || '';
    const studentEmail = v.user?.email?.toLowerCase() || '';
    const campus = v.collegeId?.name?.toLowerCase() || '';
    const term = searchTerm.toLowerCase();
    return studentName.includes(term) || studentEmail.includes(term) || campus.includes(term);
  });

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-800 pb-6">
        <div>
          <h1 className={`text-2xl sm:text-3xl font-extrabold flex items-center gap-2.5 ${isLight ? 'text-slate-900' : 'text-white'}`}>
            <BadgeCheck className="w-8 h-8 text-emerald-400" />
            Experience & Skill Verification
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            {isSuperAdmin
              ? 'Platform-wide review console: verify self-declared student skills with project proof and GitHub evidence.'
              : `Campus verification console for ${collegeName || 'your institution'}. Approve or reject student applications.`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <SpatialTabs
            tabs={['All', 'Pending', 'Verified', 'Rejected'].map((status) => ({
              id: status,
              label: status,
            }))}
            activeTab={statusFilter}
            onChange={setStatusFilter}
          />
        </div>
      </div>

      {/* Search Filter */}
      <div>
        <SpatialInput
          icon={Search}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter by student name, email, or campus institution..."
        />
      </div>

      {/* Verifications List */}
      <SpatialPanel padding="none" className="overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
            <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>Loading experience verification requests...</p>
          </div>
        ) : filteredVerifications.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className={`border-b ${isLight ? 'border-slate-200 bg-slate-50 text-slate-600' : 'border-gray-800 bg-gray-950/40 text-gray-400'}`}>
                  <th className="py-3.5 px-6 font-semibold">Student</th>
                  <th className="py-3.5 px-4 font-semibold">Campus</th>
                  <th className="py-3.5 px-4 font-semibold">Requested Level</th>
                  <th className="py-3.5 px-4 font-semibold">Evidence Links</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold">Submitted</th>
                  <th className="py-3.5 px-6 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${isLight ? 'divide-slate-200' : 'divide-gray-800/60'}`}>
                {filteredVerifications.map((verif) => {
                  const isPending = verif.status === 'Pending';
                  const isVerified = verif.status === 'Verified';
                  const isRejected = verif.status === 'Rejected';

                  return (
                    <tr key={verif._id} className={`transition-colors ${isLight ? 'hover:bg-slate-50/80' : 'hover:bg-gray-900/40'}`}>
                      {/* Student Info */}
                      <td className={`py-4 px-6 font-medium flex items-center gap-3 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        <Avatar
                          src={verif.user?.avatarUrl}
                          name={verif.user?.name}
                          size="sm"
                          verified={verif.user?.experienceVerificationStatus === 'Verified'}
                        />
                        <div>
                          <div className={`font-bold flex items-center gap-1.5 flex-wrap ${isLight ? 'text-slate-900' : 'text-white'}`}>
                            {verif.user?.name || 'Unknown Student'}
                            <VerificationBadge status={verif.user?.experienceVerificationStatus} size="sm" />
                          </div>
                          <div className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>{verif.user?.email}</div>
                        </div>
                      </td>

                      {/* Campus */}
                      <td className={`py-4 px-4 ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>
                        <div className="flex items-center gap-1">
                          <School className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                          <span className="font-semibold">{verif.collegeId?.code || 'Campus'}</span>
                        </div>
                      </td>

                      {/* Requested Level */}
                      <td className="py-4 px-4">
                        <div className="flex flex-col items-start gap-1">
                          <ExperienceBadge
                            level={verif.requestedLevel}
                            size="sm"
                          />
                          {verif.approvedLevel && verif.approvedLevel !== verif.requestedLevel && (
                            <span className={`text-[10px] font-semibold ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>
                              Approved: {verif.approvedLevel}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Evidence Links */}
                      <td className="py-4 px-4 space-x-2">
                        {getSafeHref(verif.githubUrl) && (
                          <a
                            href={getSafeHref(verif.githubUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1 transition-colors ${isLight ? 'text-slate-500 hover:text-slate-900' : 'text-gray-400 hover:text-white'}`}
                            title="GitHub"
                          >
                            <Code2 className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {getSafeHref(verif.portfolioUrl) && (
                          <a
                            href={getSafeHref(verif.portfolioUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors"
                            title="Portfolio"
                          >
                            <Globe className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {verif.projectLinks?.length > 0 && (
                          <span className={`text-[10px] font-mono ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
                            +{verif.projectLinks.length} links
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4">
                        <StatusBadge status={verif.status} size="sm" />
                      </td>

                      {/* Submitted Date */}
                      <td className={`py-4 px-4 ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
                        {new Date(verif.createdAt).toLocaleDateString()}
                      </td>

                      {/* Action */}
                      <td className="py-4 px-6 text-right">
                        <SpatialButton
                          variant="primary"
                          size="sm"
                          onClick={() => handleOpenReview(verif)}
                        >
                          {isPending ? 'Review Proof' : 'View Details'}
                        </SpatialButton>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-16 text-center text-gray-500 space-y-2">
            <BadgeCheck className="w-12 h-12 text-gray-600 mx-auto" />
            <p className="text-sm font-semibold text-gray-400">No verification requests found</p>
            <p className="text-xs text-gray-500">
              There are no submissions currently under "{statusFilter}".
            </p>
          </div>
        )}
      </SpatialPanel>

      {/* REVIEW / AUDIT MODAL */}
      {/* Review Modal */}
      <SpatialModal
        isOpen={!!selectedVerification}
        onClose={() => setSelectedVerification(null)}
        title={selectedVerification ? `Review: ${selectedVerification.user?.name || 'Student'}` : ''}
        subtitle={selectedVerification ? `${selectedVerification.user?.email || ''} • ${selectedVerification.collegeId?.name || ''}` : ''}
        icon={BadgeCheck}
        maxWidth="max-w-xl"
      >
        {selectedVerification && (
          <div className="space-y-5">
            {/* Notification alert banners */}
            {actionSuccess && (
              <div className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
                isLight ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
              }`}>
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{actionSuccess}</span>
              </div>
            )}
            {actionError && (
              <div className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
                isLight ? 'bg-red-50 border-red-200 text-red-800' : 'bg-red-950/40 border-red-500/30 text-red-300'
              }`}>
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            {/* Student Overview Card */}
            <div className={`flex items-center gap-3.5 p-3.5 rounded-2xl border ${
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-gray-900/60 border-gray-800'
            }`}>
              <Avatar
                src={selectedVerification.user?.avatarUrl}
                name={selectedVerification.user?.name}
                size="md"
              />
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-bold truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {selectedVerification.user?.name}
                </p>
                <p className={`text-xs truncate ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
                  {selectedVerification.user?.email} • {selectedVerification.collegeId?.name}
                </p>
              </div>
            </div>

            {/* Requested & Adjustable Approved Level */}
            <div className={`p-3.5 rounded-2xl border space-y-3 ${
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-gray-900/60 border-gray-800'
            }`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-medium ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Requested Level:</span>
                <ExperienceBadge level={selectedVerification.requestedLevel} size="md" />
              </div>

              <div className={`pt-2.5 border-t space-y-2 ${isLight ? 'border-slate-200' : 'border-gray-800'}`}>
                <label className={`text-xs font-semibold block ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>
                  Approve At Level (you can lower it based on their profile)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['Beginner', 'Intermediate', 'Advanced'].map((lvl) => {
                    const isSelected = approvedLevel === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setApprovedLevel(lvl)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm shadow-indigo-500/30'
                            : isLight
                              ? 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                              : 'bg-gray-950/60 text-gray-300 border-gray-800 hover:border-indigo-500/50'
                        }`}
                      >
                        {lvl}
                      </button>
                    );
                  })}
                </div>
                {approvedLevel !== selectedVerification.requestedLevel && (
                  <p className={`text-[11px] font-medium ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>
                    Will verify at <strong>{approvedLevel}</strong> instead of requested <strong>{selectedVerification.requestedLevel}</strong>. The student will be notified.
                  </p>
                )}
              </div>
            </div>

            {/* Evidence Description */}
            <div className="space-y-1.5">
              <label className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>Submitted Experience Proof</label>
              <div className={`p-4 rounded-2xl border text-xs whitespace-pre-wrap leading-relaxed ${
                isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-gray-950/60 border-gray-800/80 text-gray-300'
              }`}>
                {selectedVerification.description}
              </div>
            </div>

            {/* External Portfolios & Links */}
            <div className="space-y-2">
              <label className={`text-xs font-semibold ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>Verified Project & Profile Links</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {getSafeHref(selectedVerification.githubUrl) && (
                  <SpatialCard
                    as="a"
                    href={getSafeHref(selectedVerification.githubUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    hover
                    interactive
                    padding="compact"
                    elevation="raised"
                    className="flex items-center justify-between text-xs cursor-pointer group"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Code2 className="w-4 h-4 text-purple-500 shrink-0" />
                      GitHub Profile
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-gray-400 group-hover:text-indigo-400 shrink-0 transition-colors" />
                  </SpatialCard>
                )}

                {getSafeHref(selectedVerification.portfolioUrl) && (
                  <SpatialCard
                    as="a"
                    href={getSafeHref(selectedVerification.portfolioUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    hover
                    interactive
                    padding="compact"
                    elevation="raised"
                    className="flex items-center justify-between text-xs cursor-pointer group"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Globe className="w-4 h-4 text-cyan-500 shrink-0" />
                      Portfolio / Website
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-gray-400 group-hover:text-indigo-400 shrink-0 transition-colors" />
                  </SpatialCard>
                )}

                {selectedVerification.projectLinks?.map((link, idx) => {
                  const safeLink = getSafeHref(link);
                  if (!safeLink) return null;
                  return (
                  <SpatialCard
                    key={idx}
                    as="a"
                    href={safeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    hover
                    interactive
                    padding="compact"
                    elevation="raised"
                    className="flex items-center justify-between text-xs col-span-1 sm:col-span-2 truncate cursor-pointer group"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <ExternalLink className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      {safeLink}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-gray-400 group-hover:text-indigo-400 shrink-0 transition-colors" />
                  </SpatialCard>
                  );
                })}
              </div>
            </div>

            {/* Review Note Input */}
            <div className="space-y-1.5">
              <label className={`text-xs font-semibold flex items-center gap-1.5 ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>
                <MessageSquare className="w-3.5 h-3.5 text-purple-500" />
                Administrative Note / Feedback (Optional on approval, recommended on rejection)
              </label>
              <SpatialTextarea
                rows={3}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="e.g. Verified 3x hackathon wins and GitHub commit history. Excellent work!"
              />
            </div>

            {/* Action Buttons */}
            <div className={`flex items-center justify-between pt-4 border-t gap-3 ${isLight ? 'border-slate-200' : 'border-gray-800'}`}>
              <SpatialButton
                type="button"
                variant="secondary"
                size="md"
                onClick={() => setSelectedVerification(null)}
              >
                Close
              </SpatialButton>

              <div className="flex items-center gap-2">
                <SpatialButton
                  type="button"
                  variant="danger"
                  size="md"
                  disabled={submitting}
                  onClick={() => handleReviewAction('Rejected')}
                  icon={XCircle}
                >
                  Reject Request
                </SpatialButton>
                <SpatialButton
                  type="button"
                  variant="primary"
                  size="md"
                  disabled={submitting}
                  isLoading={submitting}
                  onClick={() => handleReviewAction('Verified')}
                  icon={BadgeCheck}
                >
                  Approve Verification
                </SpatialButton>
              </div>
            </div>
          </div>
        )}
      </SpatialModal>
    </div>
  );
};

export default AdminVerification;
